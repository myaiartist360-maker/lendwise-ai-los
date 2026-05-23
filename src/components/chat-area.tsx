"use client"

import { useState, useEffect, useRef, useCallback, FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
    Send, Bot, User, Mic, MicOff, CheckCircle2, XCircle,
    AlertTriangle, Minus, ChevronRight, Loader2, BarChart3, RefreshCw, ClipboardList
} from 'lucide-react'
import type { ParsedLoanData } from '@/lib/loan-parser'
import type { BREResult, RuleResult, RuleStatus } from '@/lib/bre-engine'
import type { WorkflowState, WorkflowStep } from '@/lib/workflow-engine'
import { ASSET_JOURNEY, ASSET_META, AssetScreenId, AssetResult } from '@/lib/asset-registry'
import { ASSET_COMPONENTS, AssetCompletedBadge } from '@/components/assets'

// ── Types ──────────────────────────────────────────────────────────
type MessageRole = 'user' | 'assistant' | 'system-bre' | 'system-asset'
type Message = {
    id: string
    role: MessageRole
    content: string
    breResult?: BREResult
    assetId?: AssetScreenId
    assetResult?: AssetResult
}

// ── BRE Result Card ──────────────────────────────────────────────
function StatusIcon({ status }: { status: RuleStatus }) {
    if (status === 'PASS') return <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
    if (status === 'FAIL') return <XCircle className="w-4 h-4 text-red-500 shrink-0" />
    if (status === 'WARN') return <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
    return <Minus className="w-4 h-4 text-muted-foreground shrink-0" />
}

function VerdictBadge({ verdict }: { verdict: BREResult['verdict'] }) {
    const styles = {
        APPROVED: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-400',
        REFER: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400',
        DECLINED: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-400',
        INCOMPLETE: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400',
    }
    const icons = { APPROVED: '✅', REFER: '⚠️', DECLINED: '❌', INCOMPLETE: '⏳' }
    return (
        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold border ${styles[verdict]}`}>
            {icons[verdict]} {verdict}
        </span>
    )
}

function BRECard({ result, onNarrate }: { result: BREResult; onNarrate: () => void }) {
    return (
        <div className="rounded-xl border bg-card shadow-sm overflow-hidden w-full max-w-xl">
            {/* Header */}
            <div className="px-4 py-3 border-b bg-muted/30 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-primary" />
                    <span className="font-semibold text-sm">Credit Policy Evaluation</span>
                </div>
                <VerdictBadge verdict={result.verdict} />
            </div>

            {/* Score bar */}
            <div className="px-4 pt-3 pb-2">
                <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-muted-foreground">Eligibility Score</span>
                    <span className="text-xs font-bold">{result.score}/100</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                        className={`h-full rounded-full transition-all duration-700 ${result.score >= 80 ? 'bg-green-500' : result.score >= 50 ? 'bg-amber-500' : 'bg-red-500'}`}
                        style={{ width: `${result.score}%` }}
                    />
                </div>
            </div>

            {/* Rules */}
            <div className="px-4 pb-2 flex flex-col gap-1.5">
                {result.rules.map((rule, i) => (
                    <div key={i} className="flex items-start gap-2 py-1.5 border-b last:border-0">
                        <StatusIcon status={rule.status} />
                        <div className="flex-1 min-w-0">
                            <span className="text-xs font-medium">{rule.rule}</span>
                            <p className="text-xs text-muted-foreground leading-snug">{rule.detail}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* EMI summary if available */}
            {result.emi && (
                <div className="mx-4 mb-3 p-3 rounded-lg bg-primary/5 border border-primary/10">
                    <div className="grid grid-cols-3 gap-2 text-center">
                        <div>
                            <p className="text-xs text-muted-foreground">Monthly EMI</p>
                            <p className="text-sm font-bold text-primary">₹{result.emi.toLocaleString('en-IN')}</p>
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground">Interest Rate</p>
                            <p className="text-sm font-bold">{result.interestRate}%</p>
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground">Total Interest</p>
                            <p className="text-sm font-bold">₹{result.totalInterest?.toLocaleString('en-IN')}</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Narrate button */}
            <div className="px-4 pb-4">
                <Button size="sm" variant="outline" className="w-full gap-2 text-xs" onClick={onNarrate}>
                    <Bot className="w-3.5 h-3.5" />
                    Generate AI Summary (uses LLM)
                </Button>
            </div>
        </div>
    )
}

// ── Progress bar ──────────────────────────────────────────────────
function WorkflowProgress({ wf }: { wf: WorkflowState }) {
    return (
        <div className="flex items-center gap-2 px-4 py-2 border-b bg-muted/20 text-xs text-muted-foreground">
            <span className="font-medium">{wf.progressPercent}% complete</span>
            <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                <div
                    className="h-full bg-primary rounded-full transition-all duration-500"
                    style={{ width: `${wf.progressPercent}%` }}
                />
            </div>
            {wf.isComplete
                ? <span className="text-green-600 font-semibold">✓ All fields collected</span>
                : <span>{wf.missingFields.length} field{wf.missingFields.length !== 1 ? 's' : ''} remaining</span>
            }
        </div>
    )
}

// ── Main ChatArea ─────────────────────────────────────────────────
export function ChatArea() {
    const [messages, setMessages] = useState<Message[]>([])
    const [input, setInput] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [isNarrating, setIsNarrating] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [isRecording, setIsRecording] = useState(false)
    const [loanData, setLoanData] = useState<ParsedLoanData>({})
    const [workflow, setWorkflow] = useState<WorkflowState | null>(null)
    const [currentBRE, setCurrentBRE] = useState<BREResult | null>(null)
    const [elapsedSecs, setElapsedSecs] = useState(0)
    const [assetResults, setAssetResults] = useState<Partial<Record<AssetScreenId, AssetResult>>>({})

    const recognitionRef = useRef<any>(null)
    const messagesEndRef = useRef<HTMLDivElement>(null)
    const elapsedTimerRef = useRef<any>(null)

    // ── Auto-scroll ──
    const scrollToBottom = useCallback(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [])
    useEffect(() => { scrollToBottom() }, [messages, isLoading, isNarrating, scrollToBottom])

    // ── Speech Recognition ──
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
            if (SR && !recognitionRef.current) {
                recognitionRef.current = new SR()
                recognitionRef.current.continuous = false
                recognitionRef.current.lang = 'en-US'
                recognitionRef.current.onresult = (event: any) => {
                    setInput(p => p ? `${p} ${event.results[0][0].transcript}` : event.results[0][0].transcript)
                }
                recognitionRef.current.onend = () => setIsRecording(false)
                recognitionRef.current.onerror = () => setIsRecording(false)
            }
        }
    }, [])
    const toggleRecording = useCallback(() => {
        if (!recognitionRef.current) return
        if (isRecording) { recognitionRef.current.stop(); setIsRecording(false) }
        else { try { recognitionRef.current.start(); setIsRecording(true) } catch { } }
    }, [isRecording])

    // ── Initial Greeting ──
    useEffect(() => {
        addMessage('assistant', "👋 Hello! I'll help you onboard your customer's loan application.\n\nYou can **type everything at once** — e.g.:\n> *\"Om Mishra, mobile 9382382330, salary ₹50,000, personal loan ₹1 lakh for 24 months, self-employed\"*\n\nOr answer step by step. I'll check eligibility **instantly** against our credit policies — no waiting for AI.")
    }, []) // eslint-disable-line react-hooks/exhaustive-deps

    // ── Helpers ──
    function addMessage(role: MessageRole, content: string, breResult?: BREResult): string {
        const id = Date.now().toString() + Math.random()
        setMessages(prev => [...prev, { id, role, content, breResult }])
        return id
    }

    // ── Asset journey (in-chat mini-forms) ──
    function pushAsset(id: AssetScreenId) {
        setMessages(prev => [...prev, { id: `${Date.now()}-asset-${id}`, role: 'system-asset', content: '', assetId: id }])
    }

    function showBRE(bre: BREResult) {
        setCurrentBRE(bre)
        setMessages(prev => [...prev, { id: `${Date.now()}-bre`, role: 'system-bre', content: '', breResult: bre }])
        if (bre.verdict === 'APPROVED' || bre.verdict === 'REFER') {
            addMessage('assistant', "Let's complete the application — please review the loan offer below.")
            setTimeout(() => pushAsset('offer'), 500)
        }
    }

    function handleAssetComplete(msgId: string, id: AssetScreenId, result: AssetResult) {
        setAssetResults(prev => ({ ...prev, [id]: result }))
        setMessages(prev => prev.map(m => (m.id === msgId ? { ...m, assetResult: result } : m)))
        if (id === 'offer' && result.accepted === false) {
            addMessage('assistant', 'Understood — the offer has been declined. You can restart the application anytime.')
            return
        }
        addMessage('assistant', `✅ ${ASSET_META[id].ack}.`)
        const next = ASSET_JOURNEY[ASSET_JOURNEY.indexOf(id) + 1]
        if (next) setTimeout(() => pushAsset(next), 500)
        else addMessage('assistant', '🎉 The loan application journey is complete — the amount has been disbursed.')
    }

    function getLLMSettings() {
        try {
            const s = localStorage.getItem('llm_settings')
            return s ? JSON.parse(s) : null
        } catch { return null }
    }

    // ── MODE A: Parse + BRE (no LLM, instant) ──
    async function runParseAndBRE(userText: string, currentData: ParsedLoanData): Promise<{ merged: ParsedLoanData; wf: WorkflowState; bre: BREResult | null }> {
        const resp = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                messages: [{ role: 'user', content: userText }],
                collectedData: currentData,
                mode: 'parse',
            })
        })
        if (!resp.ok) throw new Error(`Parse failed: ${resp.status}`)
        return resp.json()
    }

    // ── MODE B: LLM Narrative (called once after BRE) ──
    async function narrateResult(bre: BREResult, data: ParsedLoanData) {
        setIsNarrating(true)
        setElapsedSecs(0)
        elapsedTimerRef.current = setInterval(() => setElapsedSecs(s => s + 1), 1000)

        const llmSettings = getLLMSettings()
        const isLocal = llmSettings?.provider === 'ollama'
        const timeoutMs = isLocal ? 180000 : 60000

        try {
            const controller = new AbortController()
            const timeout = setTimeout(() => controller.abort(), timeoutMs)

            const resp = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    messages: [],
                    llmSettings,
                    collectedData: { bre, loanData: data },
                    mode: 'narrate',
                }),
                signal: controller.signal
            })
            clearTimeout(timeout)
            if (!resp.ok) throw new Error(`Narrate failed: ${resp.status}`)

            const msgId = Date.now().toString()
            setMessages(prev => [...prev, { id: msgId, role: 'assistant', content: '' }])

            const reader = resp.body!.getReader()
            const decoder = new TextDecoder()
            let accumulated = ''
            while (true) {
                const { done, value } = await reader.read()
                if (done) break
                accumulated += decoder.decode(value, { stream: true })
                setMessages(prev => prev.map(m => m.id === msgId ? { ...m, content: accumulated } : m))
            }
        } catch (e: any) {
            if (e.name === 'AbortError') {
                addMessage('assistant', '⚠️ AI summary timed out. The BRE result above is the authoritative decision — no LLM needed.')
            } else {
                addMessage('assistant', `⚠️ AI summary unavailable: ${e.message}. The BRE result above is the authoritative decision.`)
            }
        } finally {
            setIsNarrating(false)
            clearInterval(elapsedTimerRef.current)
        }
    }

    // ── MODE C: Free-form LLM question ──
    async function askLLM(msgHistory: Message[]) {
        setIsLoading(true)
        setElapsedSecs(0)
        const llmSettings = getLLMSettings()
        const isLocal = llmSettings?.provider === 'ollama'
        const timeoutMs = isLocal ? 180000 : 60000
        elapsedTimerRef.current = setInterval(() => setElapsedSecs(s => s + 1), 1000)

        try {
            const controller = new AbortController()
            const timeout = setTimeout(() => controller.abort(), timeoutMs)

            const resp = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    messages: msgHistory.map(m => ({ role: m.role === 'system-bre' ? 'assistant' : m.role, content: m.content })),
                    llmSettings,
                    collectedData: { loanData },
                    mode: 'question',
                }),
                signal: controller.signal
            })
            clearTimeout(timeout)
            if (!resp.ok) throw new Error(`LLM failed: ${resp.status}`)

            const msgId = Date.now().toString()
            setMessages(prev => [...prev, { id: msgId, role: 'assistant', content: '' }])

            const reader = resp.body!.getReader()
            const decoder = new TextDecoder()
            let accumulated = ''
            while (true) {
                const { done, value } = await reader.read()
                if (done) break
                accumulated += decoder.decode(value, { stream: true })
                if (accumulated.trim().length > 0) setIsLoading(false)
                setMessages(prev => prev.map(m => m.id === msgId ? { ...m, content: accumulated } : m))
            }
        } catch (e: any) {
            if (e.name === 'AbortError') setError(`LLM timed out. Try a faster model or check Ollama status.`)
            else setError(e.message)
        } finally {
            setIsLoading(false)
            clearInterval(elapsedTimerRef.current)
        }
    }

    // ── Submit ──
    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault()
        const text = input.trim()
        if (!text || isLoading || isNarrating) return
        setError(null)
        setInput('')

        // Show user message immediately
        addMessage('user', text)
        const updatedMessages: Message[] = [...messages, { id: Date.now().toString(), role: 'user', content: text }]

        setIsLoading(true)
        try {
            // Always try to parse first (instant, no LLM)
            const { merged, wf, bre } = await runParseAndBRE(text, loanData)
            setLoanData(merged)
            setWorkflow(wf)
            setIsLoading(false)

            const newFields = Object.entries(merged)
                .filter(([k, v]) => v !== undefined && (loanData as any)[k] === undefined)
                .map(([k]) => k)

            // If multiple new fields were parsed, acknowledge them
            if (newFields.length > 1) {
                const fieldSummary = newFields.join(', ').replace(/([A-Z])/g, ' $1').trim()
                addMessage('assistant', `✅ Got it! I captured: **${fieldSummary.replace('loan Product', 'Loan Product').replace('loan Amount', 'Loan Amount').replace('loan Tenure Months', 'Loan Tenure').replace('monthly Income', 'Monthly Income').replace('employment Type', 'Employment').replace('customer Name', 'Customer Name').replace('mobile Number', 'Mobile Number')}**`)
            }

            // If BRE ran, show result card
            if (bre && bre.verdict !== 'INCOMPLETE') {
                showBRE(bre)
            } else if (wf.nextStep) {
                // Ask next guided question (NO LLM)
                const step = wf.nextStep
                addMessage('assistant', step.question)
            } else if (wf.isComplete && !bre) {
                // Trigger BRE explicitly when workflow done
                const { bre: finalBRE } = await runParseAndBRE('', merged)
                if (finalBRE) showBRE(finalBRE)
            }

            // If the text doesn't look like data input, it's a question — ask LLM
            const looksLikeQuestion = /\?$|what|how|when|where|why|can|could|should|is|are|do|does|tell me|explain|help/i.test(text)
                && newFields.length === 0
            if (looksLikeQuestion) {
                await askLLM(updatedMessages)
            }
        } catch (e: any) {
            setIsLoading(false)
            setError(e.message || 'Something went wrong')
        }
    }

    // ── Choice button click ──
    const handleChoice = async (value: string) => {
        if (!workflow?.nextStep || isLoading || isNarrating) return
        setError(null)
        addMessage('user', value)
        setIsLoading(true)
        try {
            const { merged, wf, bre } = await runParseAndBRE(value, loanData)
            setLoanData(merged)
            setWorkflow(wf)
            setIsLoading(false)
            if (bre && bre.verdict !== 'INCOMPLETE') {
                showBRE(bre)
            } else if (wf.nextStep) {
                addMessage('assistant', wf.nextStep.question)
            }
        } catch (e: any) {
            setIsLoading(false)
            setError(e.message)
        }
    }

    const currentStep = workflow?.nextStep

    return (
        <div className="flex-1 flex flex-col h-full bg-background relative overflow-hidden">

            {/* Progress bar */}
            {workflow && <WorkflowProgress wf={workflow} />}

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 pb-36">
                <div className="max-w-2xl mx-auto flex flex-col gap-5">
                    {messages.map((m) => {
                        if (m.role === 'system-bre' && m.breResult) {
                            return (
                                <div key={m.id} className="flex gap-3 justify-start">
                                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-1">
                                        <BarChart3 className="w-4 h-4 text-primary" />
                                    </div>
                                    <BRECard
                                        result={m.breResult}
                                        onNarrate={() => narrateResult(m.breResult!, loanData)}
                                    />
                                </div>
                            )
                        }
                        if (m.role === 'system-asset' && m.assetId) {
                            const AssetComp = ASSET_COMPONENTS[m.assetId]
                            return (
                                <div key={m.id} className="flex gap-3 justify-start">
                                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-1">
                                        <ClipboardList className="w-4 h-4 text-primary" />
                                    </div>
                                    {m.assetResult
                                        ? <AssetCompletedBadge id={m.assetId} />
                                        : <AssetComp
                                            context={{ loanData, bre: currentBRE, results: assetResults }}
                                            onComplete={(r) => handleAssetComplete(m.id, m.assetId!, r)}
                                        />}
                                </div>
                            )
                        }
                        return (
                            <div key={m.id} className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                {m.role !== 'user' && (
                                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-1">
                                        <Bot className="w-4 h-4 text-primary" />
                                    </div>
                                )}
                                <div className={`px-4 py-3 rounded-2xl max-w-[80%] text-sm leading-relaxed ${m.role === 'user'
                                    ? 'bg-primary text-primary-foreground rounded-tr-sm'
                                    : 'bg-muted/60 rounded-tl-sm'
                                    }`}>
                                    {m.content}
                                </div>
                                {m.role === 'user' && (
                                    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center shrink-0 mt-1">
                                        <User className="w-4 h-4 text-muted-foreground" />
                                    </div>
                                )}
                            </div>
                        )
                    })}

                    {/* Choice buttons */}
                    {currentStep?.type === 'choice' && currentStep.options && !isLoading && !isNarrating && (
                        <div className="flex gap-2 flex-wrap ml-11">
                            {currentStep.options.map(opt => (
                                <Button key={opt} variant="outline" size="sm"
                                    className="rounded-full text-xs hover:bg-primary hover:text-primary-foreground transition-all"
                                    onClick={() => handleChoice(opt)}>
                                    {opt}
                                </Button>
                            ))}
                        </div>
                    )}

                    {/* Loading: BRE running (instant) */}
                    {isLoading && (
                        <div className="flex gap-3 justify-start">
                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                                <Bot className="w-4 h-4 text-primary animate-pulse" />
                            </div>
                            <div className="px-4 py-3 rounded-2xl bg-muted/60 text-sm flex items-center gap-2">
                                <Loader2 className="w-4 h-4 animate-spin text-primary" />
                                Running credit policy checks...
                            </div>
                        </div>
                    )}

                    {/* Loading: LLM narrating */}
                    {isNarrating && (
                        <div className="flex gap-3 justify-start">
                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                                <Bot className="w-4 h-4 text-primary animate-pulse" />
                            </div>
                            <div className="px-4 py-3 rounded-2xl bg-muted/60 text-sm flex items-center gap-2 min-w-[220px]">
                                <Loader2 className="w-4 h-4 animate-spin text-primary" />
                                <span>Generating AI summary... <span className="font-mono text-xs text-muted-foreground">{elapsedSecs}s</span></span>
                            </div>
                        </div>
                    )}

                    {/* Error */}
                    {error && (
                        <div className="flex gap-3 justify-start">
                            <div className="w-8 h-8 rounded-full bg-destructive/10 flex items-center justify-center shrink-0">
                                <XCircle className="w-4 h-4 text-destructive" />
                            </div>
                            <div className="px-4 py-3 rounded-2xl bg-destructive/10 text-destructive text-sm max-w-[80%]">
                                <p className="font-semibold mb-0.5">Error</p>
                                <p>{error}</p>
                            </div>
                        </div>
                    )}

                    <div ref={messagesEndRef} />
                </div>
            </div>

            {/* Input bar */}
            <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-background via-background/95 to-transparent">
                <form onSubmit={handleSubmit} className="max-w-2xl mx-auto flex items-center gap-2 bg-muted/40 px-3 py-2 rounded-2xl border shadow-sm">
                    <Input
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        placeholder={currentStep ? currentStep.question : 'Type a question or add more details...'}
                        className="border-0 focus-visible:ring-0 bg-transparent flex-1 h-9 shadow-none text-sm"
                    />
                    <Button type="button" variant="ghost" size="icon"
                        onClick={toggleRecording}
                        className={`h-8 w-8 rounded-full ${isRecording ? 'text-destructive animate-pulse' : 'text-muted-foreground'}`}>
                        {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    </Button>
                    <Button type="submit" size="icon" disabled={isLoading || isNarrating || !input.trim()}
                        className="h-8 w-8 rounded-full shrink-0">
                        <Send className="w-4 h-4" />
                    </Button>
                </form>
                <p className="text-center text-xs text-muted-foreground mt-1.5">
                    ⚡ Eligibility checked instantly by BRE &nbsp;·&nbsp; AI only used for final summary
                </p>
            </div>
        </div>
    )
}
