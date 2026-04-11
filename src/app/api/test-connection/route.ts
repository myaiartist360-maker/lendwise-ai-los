import { NextResponse } from 'next/server'

export const maxDuration = 30

export async function POST(req: Request) {
    const { provider, model, apiKey, baseUrl } = await req.json()

    try {
        if (provider === 'ollama') {
            // Direct Ollama API test — lightweight, no policies loaded
            const ollamaUrl = (baseUrl || 'http://localhost:11434')
            const res = await fetch(`${ollamaUrl}/api/generate`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    model: model,
                    prompt: 'Hi',
                    stream: false,
                    options: { num_predict: 20 }  // very short response
                }),
                signal: AbortSignal.timeout(15000) // 15s timeout
            })

            if (!res.ok) {
                const text = await res.text()
                return NextResponse.json({ ok: false, message: `Ollama error (${res.status}): ${text.substring(0, 200)}` })
            }

            const data = await res.json()
            return NextResponse.json({ ok: true, message: data.response?.substring(0, 100) || 'Connected!' })

        } else if (provider === 'google') {
            // Test Google Gemini
            const key = apiKey || process.env.GOOGLE_GENERATIVE_AI_API_KEY
            if (!key) return NextResponse.json({ ok: false, message: 'No API key configured' })

            const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ contents: [{ parts: [{ text: 'Say hi' }] }], generationConfig: { maxOutputTokens: 20 } }),
                signal: AbortSignal.timeout(15000)
            })

            if (!res.ok) {
                const err = await res.json().catch(() => ({}))
                return NextResponse.json({ ok: false, message: err.error?.message || `Status ${res.status}` })
            }

            return NextResponse.json({ ok: true, message: 'Connected to Google Gemini!' })

        } else if (provider === 'openai') {
            const key = apiKey || process.env.OPENAI_API_KEY
            if (!key) return NextResponse.json({ ok: false, message: 'No API key configured' })

            const res = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
                body: JSON.stringify({ model, messages: [{ role: 'user', content: 'Say hi' }], max_tokens: 20 }),
                signal: AbortSignal.timeout(15000)
            })

            if (!res.ok) {
                const err = await res.json().catch(() => ({}))
                return NextResponse.json({ ok: false, message: err.error?.message || `Status ${res.status}` })
            }

            return NextResponse.json({ ok: true, message: 'Connected to OpenAI!' })

        } else if (provider === 'openrouter') {
            const key = apiKey || process.env.OPENROUTER_API_KEY
            if (!key) return NextResponse.json({ ok: false, message: 'No API key configured. Get one at openrouter.ai' })

            const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${key}`,
                    'HTTP-Referer': 'http://localhost:3000',
                    'X-Title': 'LOS Assistant'
                },
                body: JSON.stringify({ model, messages: [{ role: 'user', content: 'Say hi' }], max_tokens: 20 }),
                signal: AbortSignal.timeout(15000)
            })

            if (!res.ok) {
                const err = await res.json().catch(() => ({}))
                return NextResponse.json({ ok: false, message: err.error?.message || `Status ${res.status}` })
            }

            return NextResponse.json({ ok: true, message: 'Connected to OpenRouter!' })

        } else if (provider === 'anthropic') {
            const key = apiKey || process.env.ANTHROPIC_API_KEY
            if (!key) return NextResponse.json({ ok: false, message: 'No API key configured' })

            const res = await fetch('https://api.anthropic.com/v1/messages', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-api-key': key,
                    'anthropic-version': '2023-06-01'
                },
                body: JSON.stringify({ model, messages: [{ role: 'user', content: 'Say hi' }], max_tokens: 20 }),
                signal: AbortSignal.timeout(15000)
            })

            if (!res.ok) {
                const err = await res.json().catch(() => ({}))
                return NextResponse.json({ ok: false, message: err.error?.message || `Status ${res.status}` })
            }

            return NextResponse.json({ ok: true, message: 'Connected to Anthropic!' })

        } else {
            return NextResponse.json({ ok: false, message: `Provider '${provider}' not supported for testing` })
        }

    } catch (error: any) {
        if (error.name === 'TimeoutError' || error.name === 'AbortError') {
            return NextResponse.json({ ok: false, message: 'Connection timed out (15s). Is the server running?' })
        }
        return NextResponse.json({ ok: false, message: error.message || 'Connection failed' })
    }
}
