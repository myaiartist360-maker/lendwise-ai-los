"use client"

import { useState } from 'react'
import { BadgeIndianRupee, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { AssetCard } from './asset-card'
import { AssetScreenProps, assetStep, callAssetApi } from '@/lib/asset-registry'

const inr = (n?: number) => '₹' + (n ?? 0).toLocaleString('en-IN')

export function OfferScreen({ context, onComplete }: AssetScreenProps) {
    const [busy, setBusy] = useState(false)
    const bre = context.bre || {}
    const loan = context.loanData || {}
    const amount = loan.loanAmount || bre.maxEligibleAmount || 0
    const tenure = loan.loanTenureMonths || 0

    const accept = async () => {
        setBusy(true)
        const res = await callAssetApi('accept-offer')
        onComplete({ accepted: true, amount, reference: res.reference })
    }

    return (
        <AssetCard icon={BadgeIndianRupee} title="Your Loan Offer" step={assetStep('offer')}>
            <p className="text-sm text-muted-foreground mb-3">
                Based on the eligibility check, here is the pre-approved offer for{' '}
                <span className="font-medium text-foreground">{loan.customerName || 'the customer'}</span>.
            </p>
            <div className="grid grid-cols-2 gap-3 mb-4">
                <Stat label="Sanctioned Amount" value={inr(amount)} highlight />
                <Stat label="Monthly EMI" value={inr(bre.emi)} highlight />
                <Stat label="Interest Rate" value={`${bre.interestRate ?? '-'}% p.a.`} />
                <Stat label="Tenure" value={`${tenure} months`} />
                <Stat label="Total Interest" value={inr(bre.totalInterest)} />
                <Stat label="Total Payable" value={inr(bre.totalPayment)} />
            </div>
            <div className="flex gap-2">
                <Button size="sm" className="flex-1" onClick={accept} disabled={busy}>
                    {busy && <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />}
                    Accept Offer
                </Button>
                <Button size="sm" variant="outline" onClick={() => onComplete({ accepted: false })} disabled={busy}>
                    Decline
                </Button>
            </div>
        </AssetCard>
    )
}

function Stat({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
    return (
        <div className={`rounded-lg p-2.5 border ${highlight ? 'bg-primary/5 border-primary/15' : 'bg-muted/30'}`}>
            <p className="text-[11px] text-muted-foreground">{label}</p>
            <p className={`text-sm font-bold ${highlight ? 'text-primary' : ''}`}>{value}</p>
        </div>
    )
}
