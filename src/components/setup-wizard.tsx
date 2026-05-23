"use client"

import { useEffect, useState } from 'react'
import { Cpu, Boxes, Puzzle, Palette, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { SettingsPanel } from '@/components/settings-panel'

// ── Config persistence helpers ──────────────────────────────────────
function loadConfig<T>(key: string, fallback: T): T {
    if (typeof window === 'undefined') return fallback
    try {
        const raw = localStorage.getItem(key)
        return raw ? { ...fallback, ...JSON.parse(raw) } : fallback
    } catch { return fallback }
}
function saveConfig(key: string, value: unknown) {
    localStorage.setItem(key, JSON.stringify(value))
}

// ── Defaults ────────────────────────────────────────────────────────
type ProductConfig = { name: string; minIncome: number; minCreditScore: number; baseRate: number; maxFOIR: number }
const DEFAULT_PRODUCTS: ProductConfig[] = [
    { name: 'Personal Loan', minIncome: 25000, minCreditScore: 700, baseRate: 10.5, maxFOIR: 50 },
    { name: 'Home Loan', minIncome: 35000, minCreditScore: 700, baseRate: 8.5, maxFOIR: 50 },
    { name: 'Auto Loan', minIncome: 20000, minCreditScore: 680, baseRate: 8.5, maxFOIR: 55 },
]

type Connector = { name: string; endpoint: string; enabled: boolean }
const DEFAULT_CONNECTORS: Connector[] = [
    { name: 'Equifax Credit Bureau', endpoint: 'https://api.equifax.in/v1/score', enabled: true },
    { name: 'KYC Verification API', endpoint: 'https://api.kyc.gov.in/verify', enabled: true },
    { name: 'AML / Sanctions Check', endpoint: 'https://api.aml.example/screen', enabled: true },
    { name: 'Account Aggregator', endpoint: 'https://api.sahamati.org.in/aa', enabled: true },
    { name: 'e-Sign Provider', endpoint: 'https://api.esign.example/sign', enabled: false },
]

type Branding = { orgName: string; logoInitial: string; supportEmail: string; consentText: string }
const DEFAULT_BRANDING: Branding = {
    orgName: 'LendWise AI',
    logoInitial: 'L',
    supportEmail: 'support@lendwise.ai',
    consentText: 'I authorise a credit bureau inquiry and consent to processing of my data as per the Privacy Policy.',
}

const TABS = [
    { id: 'models', label: 'AI Models', icon: Cpu },
    { id: 'products', label: 'Loan Products', icon: Boxes },
    { id: 'connectors', label: 'API Connectors', icon: Puzzle },
    { id: 'branding', label: 'Branding & Consent', icon: Palette },
] as const

export function SetupWizard() {
    const [tab, setTab] = useState<(typeof TABS)[number]['id']>('models')

    return (
        <div className="flex-1 flex flex-col h-full bg-muted/10">
            <div className="px-8 pt-6">
                <h1 className="text-2xl font-bold tracking-tight">Setup</h1>
                <p className="text-muted-foreground text-sm">
                    Configure everything the Loan Origination System needs to run.
                </p>
                <div className="flex gap-1 mt-4 border-b">
                    {TABS.map(t => {
                        const Icon = t.icon
                        return (
                            <button
                                key={t.id}
                                onClick={() => setTab(t.id)}
                                className={`flex items-center gap-1.5 px-3 py-2 text-sm border-b-2 -mb-px transition-colors ${tab === t.id
                                    ? 'border-primary text-foreground font-medium'
                                    : 'border-transparent text-muted-foreground hover:text-foreground'}`}
                            >
                                <Icon className="w-4 h-4" />
                                {t.label}
                            </button>
                        )
                    })}
                </div>
            </div>

            <div className="flex-1 overflow-hidden">
                {tab === 'models' && <SettingsPanel />}
                {tab === 'products' && <ProductsTab />}
                {tab === 'connectors' && <ConnectorsTab />}
                {tab === 'branding' && <BrandingTab />}
            </div>
        </div>
    )
}

// ── Save button with transient confirmation ─────────────────────────
function SaveButton({ onSave }: { onSave: () => void }) {
    const [saved, setSaved] = useState(false)
    return (
        <Button onClick={() => { onSave(); setSaved(true); setTimeout(() => setSaved(false), 2000) }}>
            {saved ? <><Check className="w-4 h-4 mr-2" /> Saved!</> : 'Save Changes'}
        </Button>
    )
}

// ── Loan Products tab ───────────────────────────────────────────────
function ProductsTab() {
    const [products, setProducts] = useState<ProductConfig[]>(DEFAULT_PRODUCTS)
    useEffect(() => { setProducts(loadConfig('los_products_config', DEFAULT_PRODUCTS)) }, [])

    const update = (i: number, field: keyof ProductConfig, value: number) =>
        setProducts(prev => prev.map((p, idx) => (idx === i ? { ...p, [field]: value } : p)))

    return (
        <ScrollArea className="h-full">
            <div className="max-w-2xl mx-auto p-8 space-y-4">
                {products.map((p, i) => (
                    <Card key={p.name}>
                        <CardHeader>
                            <CardTitle className="text-lg">{p.name}</CardTitle>
                            <CardDescription>Eligibility thresholds for this product</CardDescription>
                        </CardHeader>
                        <CardContent className="grid grid-cols-2 gap-4">
                            <NumberField label="Min Monthly Income (₹)" value={p.minIncome}
                                onChange={v => update(i, 'minIncome', v)} />
                            <NumberField label="Min Credit Score" value={p.minCreditScore}
                                onChange={v => update(i, 'minCreditScore', v)} />
                            <NumberField label="Base Interest Rate (%)" value={p.baseRate} step={0.1}
                                onChange={v => update(i, 'baseRate', v)} />
                            <NumberField label="Max FOIR (%)" value={p.maxFOIR}
                                onChange={v => update(i, 'maxFOIR', v)} />
                        </CardContent>
                    </Card>
                ))}
                <div className="flex justify-end">
                    <SaveButton onSave={() => saveConfig('los_products_config', products)} />
                </div>
            </div>
        </ScrollArea>
    )
}

function NumberField({ label, value, onChange, step }: { label: string; value: number; onChange: (v: number) => void; step?: number }) {
    return (
        <div className="space-y-1.5">
            <Label className="text-xs">{label}</Label>
            <Input type="number" step={step} value={value}
                onChange={e => onChange(parseFloat(e.target.value) || 0)} className="h-9" />
        </div>
    )
}

// ── API Connectors tab ──────────────────────────────────────────────
function ConnectorsTab() {
    const [connectors, setConnectors] = useState<Connector[]>(DEFAULT_CONNECTORS)
    useEffect(() => { setConnectors(loadConfig('los_connectors_config', DEFAULT_CONNECTORS)) }, [])

    const update = (i: number, patch: Partial<Connector>) =>
        setConnectors(prev => prev.map((c, idx) => (idx === i ? { ...c, ...patch } : c)))

    return (
        <ScrollArea className="h-full">
            <div className="max-w-2xl mx-auto p-8 space-y-3">
                {connectors.map((c, i) => (
                    <Card key={c.name}>
                        <CardContent className="p-4 flex items-center gap-4">
                            <div className="flex-1 min-w-0 space-y-2">
                                <p className="font-medium text-sm">{c.name}</p>
                                <Input value={c.endpoint} onChange={e => update(i, { endpoint: e.target.value })}
                                    className="h-8 text-xs font-mono" />
                            </div>
                            <button
                                onClick={() => update(i, { enabled: !c.enabled })}
                                className={`w-11 h-6 rounded-full transition-colors shrink-0 relative ${c.enabled ? 'bg-primary' : 'bg-muted-foreground/30'}`}
                            >
                                <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform ${c.enabled ? 'translate-x-5' : 'translate-x-0.5'}`} />
                            </button>
                        </CardContent>
                    </Card>
                ))}
                <div className="flex justify-end">
                    <SaveButton onSave={() => saveConfig('los_connectors_config', connectors)} />
                </div>
            </div>
        </ScrollArea>
    )
}

// ── Branding & Consent tab ──────────────────────────────────────────
function BrandingTab() {
    const [branding, setBranding] = useState<Branding>(DEFAULT_BRANDING)
    useEffect(() => { setBranding(loadConfig('los_branding_config', DEFAULT_BRANDING)) }, [])

    const set = (patch: Partial<Branding>) => setBranding(prev => ({ ...prev, ...patch }))

    return (
        <ScrollArea className="h-full">
            <div className="max-w-2xl mx-auto p-8 space-y-4">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">Organisation</CardTitle>
                        <CardDescription>Branding shown across the application</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-1.5">
                            <Label className="text-xs">Organisation Name</Label>
                            <Input value={branding.orgName} onChange={e => set({ orgName: e.target.value })} className="h-9" />
                        </div>
                        <div className="space-y-1.5">
                            <Label className="text-xs">Logo Initial</Label>
                            <Input value={branding.logoInitial} maxLength={2}
                                onChange={e => set({ logoInitial: e.target.value })} className="h-9 w-20" />
                        </div>
                        <div className="space-y-1.5">
                            <Label className="text-xs">Support Email</Label>
                            <Input type="email" value={branding.supportEmail}
                                onChange={e => set({ supportEmail: e.target.value })} className="h-9" />
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">Default Consent Text</CardTitle>
                        <CardDescription>Shown to applicants in the chat consent screen</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <textarea
                            value={branding.consentText}
                            onChange={e => set({ consentText: e.target.value })}
                            className="w-full h-28 resize-none text-sm bg-background border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-primary/30"
                        />
                    </CardContent>
                </Card>
                <div className="flex justify-end">
                    <SaveButton onSave={() => saveConfig('los_branding_config', branding)} />
                </div>
            </div>
        </ScrollArea>
    )
}
