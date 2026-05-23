"use client"

import { useState } from 'react'
import { Landmark, Loader2, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { AssetCard } from './asset-card'
import { AssetScreenProps, assetStep, callAssetApi } from '@/lib/asset-registry'

const BANKS = ['HDFC Bank', 'ICICI Bank', 'State Bank of India', 'Axis Bank', 'Kotak Mahindra']
const inr = (n: number) => '₹' + n.toLocaleString('en-IN')

export function AccountAggregatorScreen({ onComplete }: AssetScreenProps) {
    const [stage, setStage] = useState<'select' | 'fetching' | 'done'>('select')
    const [bank, setBank] = useState('')
    const [data, setData] = useState<any>(null)

    const fetchStatements = async () => {
        setStage('fetching')
        const res = await callAssetApi('fetch-aa', { bank })
        setData(res)
        setStage('done')
    }

    return (
        <AssetCard icon={Landmark} title="Account Aggregator" step={assetStep('account-aggregator')}>
            {stage === 'select' && (
                <>
                    <p className="text-sm text-muted-foreground mb-3">
                        Securely fetch bank statements via the Account Aggregator framework — no manual uploads needed.
                    </p>
                    <div className="flex flex-wrap gap-2 mb-4">
                        {BANKS.map(b => (
                            <button
                                key={b}
                                onClick={() => setBank(b)}
                                className={`px-3 py-1.5 rounded-full text-xs border transition-colors ${bank === b ? 'bg-primary text-primary-foreground border-primary' : 'hover:bg-muted/40'}`}
                            >
                                {b}
                            </button>
                        ))}
                    </div>
                    <Button size="sm" className="w-full" disabled={!bank} onClick={fetchStatements}>
                        Link &amp; Fetch Statements
                    </Button>
                </>
            )}

            {stage === 'fetching' && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground py-4 justify-center">
                    <Loader2 className="w-4 h-4 animate-spin text-primary" />
                    Fetching statements from {bank}…
                </div>
            )}

            {stage === 'done' && data && (
                <>
                    <div className="flex items-center gap-1.5 text-sm font-medium text-green-600 mb-3">
                        <CheckCircle2 className="w-4 h-4" /> Statements retrieved
                    </div>
                    <div className="space-y-1.5 mb-3">
                        {data.accounts?.map((a: any, i: number) => (
                            <div key={i} className="flex justify-between text-xs p-2 rounded-lg bg-muted/30">
                                <span>{a.bank} · {a.type} · {a.accountNo}</span>
                                <span className="font-medium">{inr(a.balance)}</span>
                            </div>
                        ))}
                    </div>
                    <div className="grid grid-cols-3 gap-2 mb-4 text-center">
                        <Mini label="Avg Credit" value={inr(data.summary.avgMonthlyCredit)} />
                        <Mini label="Avg Debit" value={inr(data.summary.avgMonthlyDebit)} />
                        <Mini label="Bounces" value={String(data.summary.bounces)} />
                    </div>
                    <Button size="sm" className="w-full" onClick={() => onComplete({ ...data })}>
                        Continue
                    </Button>
                </>
            )}
        </AssetCard>
    )
}

function Mini({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-lg bg-muted/30 p-2">
            <p className="text-[10px] text-muted-foreground">{label}</p>
            <p className="text-xs font-bold">{value}</p>
        </div>
    )
}
