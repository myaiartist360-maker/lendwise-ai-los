import { streamText } from 'ai'
import { google, createGoogleGenerativeAI } from '@ai-sdk/google'
import { NextResponse } from 'next/server'
import { parseLoanInput, mergeParseData, ParsedLoanData } from '@/lib/loan-parser'
import { evaluateLoanApplication, BREResult } from '@/lib/bre-engine'
import { getWorkflowState } from '@/lib/workflow-engine'

export const maxDuration = 60

// ── Model factory ──
function getModel(provider: string, modelName: string, apiKey?: string, baseUrl?: string) {
    switch (provider) {
        case 'google':
            if (apiKey) {
                const g = createGoogleGenerativeAI({ apiKey })
                return g(modelName)
            }
            return google(modelName)
        case 'ollama': {
            const { createOpenAI } = require('@ai-sdk/openai')
            const ollama = createOpenAI({
                baseURL: (baseUrl || 'http://localhost:11434') + '/v1',
                apiKey: 'ollama',
                compatibility: 'compatible'
            })
            return ollama.chat(modelName)
        }
        case 'openai': {
            const { createOpenAI } = require('@ai-sdk/openai')
            const oa = createOpenAI({ apiKey, compatibility: 'compatible' })
            return oa.chat(modelName)
        }
        case 'openrouter': {
            const { createOpenAI } = require('@ai-sdk/openai')
            const or = createOpenAI({
                baseURL: 'https://openrouter.ai/api/v1',
                apiKey: apiKey || process.env.OPENROUTER_API_KEY,
                compatibility: 'compatible',
                headers: { 'HTTP-Referer': 'http://localhost:3000', 'X-Title': 'LOS App' }
            })
            return or.chat(modelName)
        }
        default:
            return google(modelName || 'gemini-2.0-flash')
    }
}

export async function POST(req: Request) {
    const { messages, llmSettings, collectedData: clientData, mode } = await req.json()

    const provider = llmSettings?.provider || 'google'
    const modelName = llmSettings?.model || 'gemini-2.0-flash'
    const apiKey = llmSettings?.apiKey || undefined
    const baseUrl = llmSettings?.baseUrl || undefined

    const lastUserMessage = messages.filter((m: any) => m.role === 'user').slice(-1)[0]?.content || ''

    // ══════════════════════════════════════════════════════════
    // MODE A: "parse" — run parser + BRE, return structured JSON
    // No LLM used at all in this path
    // ══════════════════════════════════════════════════════════
    if (mode === 'parse') {
        const freshParsed = parseLoanInput(lastUserMessage)
        const merged: ParsedLoanData = mergeParseData(clientData || {}, freshParsed)
        const wf = getWorkflowState(merged)
        let breResult: BREResult | null = null

        if (wf.isComplete || Object.keys(merged).length >= 4) {
            breResult = evaluateLoanApplication(merged)
        }

        console.log(`[LOS Orchestrator] Parsed fields: ${Object.keys(freshParsed).join(', ')}`)
        console.log(`[LOS Orchestrator] Workflow: ${wf.progressPercent}% complete, next: ${wf.nextStep?.label ?? 'done'}`)
        if (breResult) console.log(`[LOS Orchestrator] BRE verdict: ${breResult.verdict}, score: ${breResult.score}`)

        return NextResponse.json({ parsed: freshParsed, merged, workflow: wf, bre: breResult })
    }

    // ══════════════════════════════════════════════════════════
    // MODE B: "narrate" — LLM produces human-friendly summary
    // Only called ONCE after BRE is complete.
    // Tiny prompt: ~150 tokens max input.
    // ══════════════════════════════════════════════════════════
    if (mode === 'narrate') {
        const bre: BREResult = clientData.bre
        const data: ParsedLoanData = clientData.loanData

        const systemPrompt = `You are a bank loan officer assistant. Write a concise, professional 3-5 sentence summary of this loan eligibility decision for the officer. Be direct — state the verdict, EMI, key risks, and next step. Use ₹ for currency.`

        const userContent = `LOAN APPLICATION SUMMARY:
${bre.summaryLines.join('\n')}

Write the officer summary now:`

        const model = getModel(provider, modelName, apiKey, baseUrl)
        console.log(`[LOS LLM] Narrate call — provider: ${provider}, model: ${modelName}`)

        const result = await streamText({
            model,
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userContent }
            ],
            maxOutputTokens: 256,
        })
        return result.toTextStreamResponse()
    }

    // ══════════════════════════════════════════════════════════
    // MODE C: "question" — free-form chat with LLM
    // User asked something outside guided workflow (e.g. "what documents needed?")
    // LLM answers with context of already collected data.
    // ══════════════════════════════════════════════════════════
    const loanData: ParsedLoanData = clientData?.loanData || {}
    const loanContext = loanData.loanProduct
        ? `Customer context: ${loanData.loanProduct}, ${loanData.employmentType || ''}, Income ₹${loanData.monthlyIncome || '-'}/month, Loan ₹${loanData.loanAmount || '-'}.`
        : 'No loan details collected yet.'

    const systemPrompt = `You are a bank loan officer assistant. Answer the officer's question about the customer's loan application. Be concise (max 3-4 sentences). ${loanContext}`

    const model = getModel(provider, modelName, apiKey, baseUrl)
    console.log(`[LOS LLM] Question call — provider: ${provider}, model: ${modelName}`)

    const result = await streamText({
        model,
        messages: [
            { role: 'system', content: systemPrompt },
            ...messages.map((m: any) => ({ role: m.role, content: m.content }))
        ],
        maxOutputTokens: 256,
    })
    return result.toTextStreamResponse()
}
