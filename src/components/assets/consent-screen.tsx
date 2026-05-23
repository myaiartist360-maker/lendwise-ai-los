"use client"

import { useState } from 'react'
import { ShieldCheck, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { AssetCard } from './asset-card'
import { AssetScreenProps, assetStep } from '@/lib/asset-registry'

const CONSENTS = [
    'I authorise a credit bureau (CIBIL) inquiry for this loan application.',
    'I consent to retrieving my financial statements via a licensed Account Aggregator.',
    'I accept the loan Terms & Conditions, Key Facts Statement and Privacy Policy.',
]

export function ConsentScreen({ onComplete }: AssetScreenProps) {
    const [checked, setChecked] = useState<boolean[]>(CONSENTS.map(() => false))
    const allChecked = checked.every(Boolean)

    const toggle = (i: number) =>
        setChecked(prev => prev.map((c, idx) => (idx === i ? !c : c)))

    return (
        <AssetCard icon={ShieldCheck} title="Applicant Consent" step={assetStep('consent')}>
            <p className="text-sm text-muted-foreground mb-3">
                Please confirm the following consents before we proceed.
            </p>
            <div className="flex flex-col gap-2 mb-4">
                {CONSENTS.map((text, i) => (
                    <button
                        key={i}
                        onClick={() => toggle(i)}
                        className="flex items-start gap-2.5 text-left p-2.5 rounded-lg border hover:bg-muted/40 transition-colors"
                    >
                        <span className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 ${checked[i] ? 'bg-primary border-primary' : 'border-muted-foreground/40'}`}>
                            {checked[i] && <Check className="w-3 h-3 text-primary-foreground" />}
                        </span>
                        <span className="text-xs leading-snug">{text}</span>
                    </button>
                ))}
            </div>
            <Button
                size="sm"
                className="w-full"
                disabled={!allChecked}
                onClick={() => onComplete({ consented: true, consentedAt: new Date().toISOString() })}
            >
                I Agree &amp; Continue
            </Button>
        </AssetCard>
    )
}
