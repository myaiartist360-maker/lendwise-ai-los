"use client"

import { useEffect, useState } from 'react'
import { Banknote, Loader2, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { AssetCard } from './asset-card'
import { AssetScreenProps, assetStep, callAssetApi } from '@/lib/asset-registry'

const STEPS = ['Agreement signed', 'Disbursement initiated', 'Amount credited']
const inr = (n?: number) => '₹' + (n ?? 0).toLocaleString('en-IN')

export function DisbursementScreen({ context, onComplete }: AssetScreenProps) {
    const [active, setActive] = useState(0)
    const [result, setResult] = useState<any>(null)
    const amount = context.loanData?.loanAmount || context.bre?.maxEligibleAmount || 0

    useEffect(() => {
        let mounted = true
        const run = async () => {
            setActive(1)
            const res = await callAssetApi('disburse')
            if (!mounted) return
            setActive(2)
            setTimeout(() => { if (mounted) { setActive(3); setResult(res) } }, 500)
        }
        run()
        return () => { mounted = false }
    }, [])

    return (
        <AssetCard icon={Banknote} title="Loan Disbursement" step={assetStep('disbursement')}>
            <div className="space-y-2 mb-4">
                {STEPS.map((s, i) => (
                    <div key={s} className="flex items-center gap-2 text-sm">
                        {i < active
                            ? <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
                            : i === active
                                ? <Loader2 className="w-4 h-4 text-primary animate-spin shrink-0" />
                                : <span className="w-4 h-4 rounded-full border shrink-0" />}
                        <span className={i <= active ? '' : 'text-muted-foreground'}>{s}</span>
                    </div>
                ))}
            </div>
            {result && (
                <div className="rounded-lg bg-green-500/5 border border-green-500/20 p-3 mb-3 text-center">
                    <p className="text-xs text-muted-foreground">Disbursed Amount</p>
                    <p className="text-lg font-bold text-green-600">{inr(amount)}</p>
                    <p className="text-[11px] text-muted-foreground mt-1 font-mono">UTR: {result.utr}</p>
                </div>
            )}
            <Button size="sm" className="w-full" disabled={!result}
                onClick={() => onComplete({ status: 'DISBURSED', utr: result?.utr })}>
                {result ? 'Finish Application' : 'Processing…'}
            </Button>
        </AssetCard>
    )
}
