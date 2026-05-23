"use client"

import { useState } from 'react'
import { PenLine, Loader2, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AssetCard } from './asset-card'
import { AssetScreenProps, assetStep, callAssetApi } from '@/lib/asset-registry'

const inr = (n?: number) => '₹' + (n ?? 0).toLocaleString('en-IN')

export function ESignScreen({ context, onComplete }: AssetScreenProps) {
    const bre = context.bre || {}
    const loan = context.loanData || {}
    const [account, setAccount] = useState('')
    const [ifsc, setIfsc] = useState('')
    const [mandateOk, setMandateOk] = useState(false)
    const [busy, setBusy] = useState(false)

    const canSign = account.length >= 8 && ifsc.length === 11 && mandateOk

    const sign = async () => {
        setBusy(true)
        const res = await callAssetApi('esign')
        onComplete({ signed: true, signId: res.signId, mandateAccount: account })
    }

    return (
        <AssetCard icon={PenLine} title="e-Sign & e-Mandate" step={assetStep('esign')}>
            <div className="rounded-lg bg-muted/30 p-3 mb-3 text-xs space-y-1">
                <p className="font-medium text-sm mb-1">Loan Agreement Summary</p>
                <Row k="Product" v={loan.loanProduct || '-'} />
                <Row k="Amount" v={inr(loan.loanAmount)} />
                <Row k="EMI" v={`${inr(bre.emi)} / month`} />
                <Row k="Tenure" v={`${loan.loanTenureMonths || '-'} months`} />
            </div>
            <p className="text-xs text-muted-foreground mb-2">
                Set up the auto-debit (NACH) mandate for EMI collection.
            </p>
            <div className="space-y-2 mb-3">
                <div className="space-y-1">
                    <Label htmlFor="es-acc" className="text-xs">Bank Account Number</Label>
                    <Input id="es-acc" value={account} inputMode="numeric"
                        onChange={e => setAccount(e.target.value.replace(/\D/g, ''))}
                        className="h-9 font-mono" placeholder="Account number" />
                </div>
                <div className="space-y-1">
                    <Label htmlFor="es-ifsc" className="text-xs">IFSC Code</Label>
                    <Input id="es-ifsc" value={ifsc} maxLength={11}
                        onChange={e => setIfsc(e.target.value.toUpperCase())}
                        className="h-9 font-mono uppercase" placeholder="HDFC0001234" />
                </div>
            </div>
            <button onClick={() => setMandateOk(v => !v)}
                className="flex items-start gap-2 text-left mb-3 w-full">
                <span className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 ${mandateOk ? 'bg-primary border-primary' : 'border-muted-foreground/40'}`}>
                    {mandateOk && <Check className="w-3 h-3 text-primary-foreground" />}
                </span>
                <span className="text-xs leading-snug">
                    I authorise auto-debit of the monthly EMI from this account and agree to e-Sign the loan agreement via Aadhaar OTP.
                </span>
            </button>
            <Button size="sm" className="w-full" disabled={!canSign || busy} onClick={sign}>
                {busy && <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />}
                e-Sign Agreement
            </Button>
        </AssetCard>
    )
}

function Row({ k, v }: { k: string; v: string }) {
    return (
        <div className="flex justify-between">
            <span className="text-muted-foreground">{k}</span>
            <span className="font-medium">{v}</span>
        </div>
    )
}
