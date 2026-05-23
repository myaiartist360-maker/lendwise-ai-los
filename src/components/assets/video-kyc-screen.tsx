"use client"

import { useState } from 'react'
import { Video, Loader2, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { AssetCard } from './asset-card'
import { AssetScreenProps, assetStep, callAssetApi } from '@/lib/asset-registry'

export function VideoKycScreen({ onComplete }: AssetScreenProps) {
    const [stage, setStage] = useState<'idle' | 'live' | 'verifying' | 'done'>('idle')
    const [result, setResult] = useState<any>(null)

    const start = () => setStage('live')

    const complete = async () => {
        setStage('verifying')
        const res = await callAssetApi('complete-video-kyc')
        setResult(res)
        setStage('done')
    }

    return (
        <AssetCard icon={Video} title="Video KYC" step={assetStep('video-kyc')}>
            <p className="text-sm text-muted-foreground mb-3">
                A short live video verification confirms the applicant&apos;s identity.
            </p>
            <div className="rounded-lg bg-muted/40 aspect-video flex items-center justify-center mb-3 border">
                {stage === 'idle' && <Video className="w-8 h-8 text-muted-foreground/40" />}
                {stage === 'live' && (
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" /> Live session connected
                    </div>
                )}
                {stage === 'verifying' && <Loader2 className="w-6 h-6 animate-spin text-primary" />}
                {stage === 'done' && (
                    <div className="flex flex-col items-center gap-1 text-green-600">
                        <CheckCircle2 className="w-7 h-7" />
                        <span className="text-xs font-medium">Liveness {Math.round((result?.livenessScore ?? 0) * 100)}%</span>
                    </div>
                )}
            </div>
            {stage === 'idle' && <Button size="sm" className="w-full" onClick={start}>Start Video KYC</Button>}
            {stage === 'live' && <Button size="sm" className="w-full" onClick={complete}>Complete Verification</Button>}
            {stage === 'verifying' && <Button size="sm" className="w-full" disabled>Verifying…</Button>}
            {stage === 'done' && (
                <Button size="sm" className="w-full" onClick={() => onComplete({ status: result?.status || 'PASSED' })}>
                    Continue
                </Button>
            )}
        </AssetCard>
    )
}
