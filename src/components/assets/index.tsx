"use client"

import { ComponentType } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { AssetScreenId, AssetScreenProps, ASSET_META } from '@/lib/asset-registry'
import { OfferScreen } from './offer-screen'
import { ConsentScreen } from './consent-screen'
import { KycScreen } from './kyc-screen'
import { OtpScreen } from './otp-screen'
import { AccountAggregatorScreen } from './account-aggregator-screen'
import { FileUploadScreen } from './file-upload-screen'
import { VideoKycScreen } from './video-kyc-screen'
import { ESignScreen } from './esign-screen'
import { DisbursementScreen } from './disbursement-screen'

/** Maps an asset id to the React component that renders its in-chat mini-form. */
export const ASSET_COMPONENTS: Record<AssetScreenId, ComponentType<AssetScreenProps>> = {
    'offer': OfferScreen,
    'consent': ConsentScreen,
    'kyc': KycScreen,
    'otp': OtpScreen,
    'account-aggregator': AccountAggregatorScreen,
    'file-upload': FileUploadScreen,
    'video-kyc': VideoKycScreen,
    'esign': ESignScreen,
    'disbursement': DisbursementScreen,
}

/** Compact replacement shown once an asset screen has been completed. */
export function AssetCompletedBadge({ id }: { id: AssetScreenId }) {
    return (
        <div className="rounded-xl border bg-green-500/5 border-green-500/20 px-4 py-2.5 flex items-center gap-2 w-full max-w-xl">
            <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
            <span className="text-sm font-medium">{ASSET_META[id].title}</span>
            <span className="text-xs text-muted-foreground ml-auto">Completed</span>
        </div>
    )
}
