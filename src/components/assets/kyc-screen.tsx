"use client"

import { useState } from 'react'
import { Fingerprint, Loader2, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AssetCard } from './asset-card'
import { AssetScreenProps, assetStep, callAssetApi } from '@/lib/asset-registry'

export function KycScreen({ context, onComplete }: AssetScreenProps) {
    const [pan, setPan] = useState('')
    const [aadhaar, setAadhaar] = useState('')
    const [name, setName] = useState(context.loanData?.customerName || '')
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const canSubmit = pan.length === 10 && aadhaar.replace(/\D/g, '').length === 12 && name.trim().length > 1

    const submit = async () => {
        setBusy(true)
        setError(null)
        const res = await callAssetApi('submit-kyc', { pan })
        setBusy(false)
        if (!res.ok) { setError(res.message); return }
        onComplete({ verified: true, pan: pan.toUpperCase(), name: name.trim() })
    }

    return (
        <AssetCard icon={Fingerprint} title="KYC Verification" step={assetStep('kyc')}>
            <p className="text-sm text-muted-foreground mb-3">
                Enter the applicant&apos;s identity details for verification.
            </p>
            <div className="space-y-3 mb-4">
                <div className="space-y-1.5">
                    <Label htmlFor="kyc-name" className="text-xs">Full Name (as per PAN)</Label>
                    <Input id="kyc-name" value={name} onChange={e => setName(e.target.value)} className="h-9" />
                </div>
                <div className="space-y-1.5">
                    <Label htmlFor="kyc-pan" className="text-xs">PAN Number</Label>
                    <Input id="kyc-pan" value={pan} maxLength={10}
                        onChange={e => setPan(e.target.value.toUpperCase())}
                        placeholder="ABCDE1234F" className="h-9 uppercase font-mono" />
                </div>
                <div className="space-y-1.5">
                    <Label htmlFor="kyc-aadhaar" className="text-xs">Aadhaar Number</Label>
                    <Input id="kyc-aadhaar" value={aadhaar} inputMode="numeric"
                        onChange={e => setAadhaar(e.target.value.replace(/[^\d]/g, '').slice(0, 12))}
                        placeholder="12-digit Aadhaar" className="h-9 font-mono" />
                </div>
            </div>
            {error && <p className="text-xs text-destructive mb-2">{error}</p>}
            <Button size="sm" className="w-full" disabled={!canSubmit || busy} onClick={submit}>
                {busy ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <CheckCircle2 className="w-4 h-4 mr-1.5" />}
                Verify Identity
            </Button>
        </AssetCard>
    )
}
