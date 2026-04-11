"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Check, Eye, EyeOff, Loader2, Wifi, WifiOff, Cpu, Cloud, Server } from 'lucide-react'

const PROVIDERS = [
    { id: 'google', name: 'Google Gemini', icon: Cloud, models: ['gemini-3.1', 'gemini-2.5-pro', 'gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-2.0-pro', 'gemini-1.5-pro'], keyEnvVar: 'GOOGLE_GENERATIVE_AI_API_KEY', keyPlaceholder: 'AIzaSy...' },
    { id: 'openai', name: 'OpenAI', icon: Cloud, models: ['gpt-4.1', 'gpt-4.1-mini', 'gpt-4.1-nano', 'o3-mini', 'gpt-4o', 'gpt-4o-mini'], keyEnvVar: 'OPENAI_API_KEY', keyPlaceholder: 'sk-...' },
    { id: 'openrouter', name: 'OpenRouter', icon: Cloud, models: ['google/gemini-2.5-pro', 'openai/gpt-4.1', 'anthropic/claude-3.5-sonnet', 'meta-llama/llama-3.3-70b', 'deepseek/deepseek-r1', 'qwen/qwen-2.5-72b'], keyEnvVar: 'OPENROUTER_API_KEY', keyPlaceholder: 'sk-or-...' },
    { id: 'anthropic', name: 'Anthropic Claude', icon: Cloud, models: ['claude-sonnet-4-20250514', 'claude-3.5-sonnet', 'claude-3-haiku', 'claude-3-opus'], keyEnvVar: 'ANTHROPIC_API_KEY', keyPlaceholder: 'sk-ant-...' },
    { id: 'ollama', name: 'Ollama (Local)', icon: Server, models: ['gemma3:4b', 'qwen2.5', 'llama3.1', 'mistral', 'llama3', 'codellama', 'phi3', 'gemma2'], keyEnvVar: '', keyPlaceholder: 'http://localhost:11434' },
]

type LLMSettings = {
    provider: string
    model: string
    apiKey: string
    baseUrl: string
}

const DEFAULT_SETTINGS: LLMSettings = {
    provider: 'google',
    model: 'gemini-2.0-flash',
    apiKey: '',
    baseUrl: 'http://localhost:11434'
}

export function SettingsPanel() {
    const [settings, setSettings] = useState<LLMSettings>(DEFAULT_SETTINGS)
    const [showKey, setShowKey] = useState(false)
    const [isTesting, setIsTesting] = useState(false)
    const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null)
    const [saved, setSaved] = useState(false)

    useEffect(() => {
        const stored = localStorage.getItem('llm_settings')
        if (stored) {
            try {
                setSettings(JSON.parse(stored))
            } catch { /* ignore corrupted data */ }
        }
    }, [])

    const selectedProvider = PROVIDERS.find(p => p.id === settings.provider) || PROVIDERS[0]

    const handleProviderChange = (providerId: string) => {
        const provider = PROVIDERS.find(p => p.id === providerId)!
        setSettings(prev => ({
            ...prev,
            provider: providerId,
            model: provider.models[0],
            apiKey: prev.provider === providerId ? prev.apiKey : ''
        }))
        setTestResult(null)
        setSaved(false)
    }

    const handleSave = () => {
        localStorage.setItem('llm_settings', JSON.stringify(settings))
        setSaved(true)
        setTimeout(() => setSaved(false), 2000)
    }

    const handleTest = async () => {
        setIsTesting(true)
        setTestResult(null)
        try {
            const controller = new AbortController()
            const timeout = setTimeout(() => controller.abort(), 20000) // 20s client timeout

            const res = await fetch('/api/test-connection', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    provider: settings.provider,
                    model: settings.model,
                    apiKey: settings.apiKey,
                    baseUrl: settings.baseUrl
                }),
                signal: controller.signal
            })

            clearTimeout(timeout)

            const data = await res.json()
            setTestResult({ ok: data.ok, message: data.message })
        } catch (err: any) {
            if (err.name === 'AbortError') {
                setTestResult({ ok: false, message: 'Request timed out (20s). Is the model running?' })
            } else {
                setTestResult({ ok: false, message: err.message })
            }
        } finally {
            setIsTesting(false)
        }
    }

    return (
        <div className="flex-1 flex flex-col h-full bg-muted/10 p-8">
            <ScrollArea className="flex-1">
                <div className="max-w-2xl mx-auto space-y-6">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
                        <p className="text-muted-foreground">Configure your AI model and connection preferences.</p>
                    </div>

                    {/* Provider Selection */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">AI Provider</CardTitle>
                            <CardDescription>Choose your preferred language model provider</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-2 gap-3">
                                {PROVIDERS.map(provider => {
                                    const Icon = provider.icon
                                    const isSelected = settings.provider === provider.id
                                    return (
                                        <button
                                            key={provider.id}
                                            onClick={() => handleProviderChange(provider.id)}
                                            className={`flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-all ${isSelected
                                                ? 'border-primary bg-primary/5 shadow-sm'
                                                : 'border-border hover:border-muted-foreground/30 hover:bg-muted/30'
                                                }`}
                                        >
                                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isSelected ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                                                }`}>
                                                <Icon className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <p className="font-medium text-sm">{provider.name}</p>
                                                <p className="text-xs text-muted-foreground">{provider.models.length} models</p>
                                            </div>
                                            {isSelected && (
                                                <Check className="w-4 h-4 text-primary ml-auto" />
                                            )}
                                        </button>
                                    )
                                })}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Model Selection */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Model</CardTitle>
                            <CardDescription>Select a model from {selectedProvider.name}</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="flex flex-wrap gap-2">
                                {selectedProvider.models.map(model => (
                                    <button
                                        key={model}
                                        onClick={() => { setSettings(prev => ({ ...prev, model })); setTestResult(null); setSaved(false) }}
                                        className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all ${settings.model === model
                                            ? 'border-primary bg-primary text-primary-foreground'
                                            : 'border-border hover:border-muted-foreground/30 hover:bg-muted/30'
                                            }`}
                                    >
                                        <Cpu className="w-3.5 h-3.5 inline-block mr-1.5 -mt-0.5" />
                                        {model}
                                    </button>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    {/* API Key / Base URL */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">
                                {settings.provider === 'ollama' ? 'Server URL' : 'API Key'}
                            </CardTitle>
                            <CardDescription>
                                {settings.provider === 'ollama'
                                    ? 'Enter your Ollama server address (default: http://localhost:11434)'
                                    : `Enter your ${selectedProvider.name} API key`
                                }
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {settings.provider === 'ollama' ? (
                                <div className="space-y-2">
                                    <Label htmlFor="baseUrl">Base URL</Label>
                                    <Input
                                        id="baseUrl"
                                        value={settings.baseUrl}
                                        onChange={e => { setSettings(prev => ({ ...prev, baseUrl: e.target.value })); setSaved(false) }}
                                        placeholder="http://localhost:11434"
                                    />
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    <Label htmlFor="apiKey">API Key</Label>
                                    <div className="relative">
                                        <Input
                                            id="apiKey"
                                            type={showKey ? 'text' : 'password'}
                                            value={settings.apiKey}
                                            onChange={e => { setSettings(prev => ({ ...prev, apiKey: e.target.value })); setSaved(false) }}
                                            placeholder={selectedProvider.keyPlaceholder}
                                            className="pr-10"
                                        />
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="absolute right-0 top-0 h-full px-3 text-muted-foreground hover:text-foreground"
                                            onClick={() => setShowKey(!showKey)}
                                        >
                                            {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                        </Button>
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        Your key is stored locally and never sent to our servers.
                                    </p>
                                </div>
                            )}

                            {/* Test Result */}
                            {testResult && (
                                <div className={`p-3 rounded-lg text-sm flex items-center gap-2 ${testResult.ok
                                    ? 'bg-green-500/10 text-green-700 dark:text-green-400 border border-green-500/20'
                                    : 'bg-destructive/10 text-destructive border border-destructive/20'
                                    }`}>
                                    {testResult.ok ? <Wifi className="w-4 h-4 shrink-0" /> : <WifiOff className="w-4 h-4 shrink-0" />}
                                    <span className="truncate">{testResult.message}</span>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Actions */}
                    <div className="flex items-center gap-3 justify-end">
                        <Button variant="outline" onClick={handleTest} disabled={isTesting}>
                            {isTesting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Wifi className="w-4 h-4 mr-2" />}
                            Test Connection
                        </Button>
                        <Button onClick={handleSave}>
                            {saved ? <><Check className="w-4 h-4 mr-2" /> Saved!</> : 'Save Settings'}
                        </Button>
                    </div>
                </div>
            </ScrollArea>
        </div>
    )
}
