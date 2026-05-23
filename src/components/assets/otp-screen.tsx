"use client"

import { useState } from 'react'
import { Smartphone, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { AssetCard } from './asset-card'
import { AssetScreenProps, assetStep, callAssetApi } from '@/lib/asset-registry'

export function OtpScreen({ context, onComplete }: AssetScreenProps) {
    const mobile: string = context.loanData?.mobileNumber || ''
    const masked = mobile ? mobile.replace(/^(\d{2})\d{4}(\d{4})$/, '$1****$2') : 'the registered number'

    const [stage, setStage] = useState<'idle' | 'sent'>('idle')
    const [code, setCode] = useState('')
    const [busy, setBusy] = useState(false)
    const [hint, setHint] = useState('')
    const [error, setError] = useState<string | null>(null)

    const send = async () => {
        setBusy(true)
        const res = await callAssetApi('send-otp', { mobile })
        setBusy(false)
        setStage('sent')
        setHint(res.hint || '')
    }

    const verify = async () => {
        setBusy(true)
        setError(null)
        const res = await callAssetApi('verify-otp', { code })
        setBusy(false)
        if (!res.verified) { setError(res.message || 'Incorrect OTP'); return }
        onComplete({ verified: true, mobile })
    }

    return (
        <AssetCard icon={Smartphone} title="Mobile Verification" step={assetStep('otp')}>
            <p className="text-sm text-muted-foreground mb-3">
                We&apos;ll send a one-time password to <span className="font-medium text-foreground">{masked}</span>.
            </p>
            {stage === 'idle' ? (
                <Button size="sm" className="w-full" onClick={send} disabled={busy}>
                    {busy && <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />}
                    Send OTP
                </Button>
            ) : (
                <div className="space-y-3">
                    <Input
                        value={code}
                        inputMode="numeric"
                        maxLength={6}
                        onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="••••••"
                        className="h-11 text-center text-lg tracking-[0.5em] font-mono"
                    />
                    {hint && <p className="text-[11px] text-muted-foreground text-center">{hint}</p>}
                    {error && <p className="text-xs text-destructive text-center">{error}</p>}
                    <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={send} disabled={busy}>Resend</Button>
                        <Button size="sm" className="flex-1" onClick={verify} disabled={busy || code.length !== 6}>
                            {busy && <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />}
                            Verify OTP
                        </Button>
                    </div>
                </div>
            )}
        </AssetCard>
    )
}
