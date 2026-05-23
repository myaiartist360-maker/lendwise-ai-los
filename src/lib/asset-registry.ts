/**
 * ASSET REGISTRY
 * Defines the in-chat "asset screens" (mini-forms) and the ordered journey
 * the loan application follows once the BRE returns a positive verdict.
 */

export type AssetScreenId =
    | 'offer'
    | 'consent'
    | 'kyc'
    | 'otp'
    | 'account-aggregator'
    | 'file-upload'
    | 'video-kyc'
    | 'esign'
    | 'disbursement'

export type AssetResult = Record<string, any>

export type AssetContext = {
    loanData: any
    bre: any
    results: Partial<Record<AssetScreenId, AssetResult>>
}

export type AssetScreenProps = {
    context: AssetContext
    onComplete: (result: AssetResult) => void
}

/** The fixed post-eligibility application journey. */
export const ASSET_JOURNEY: AssetScreenId[] = [
    'offer',
    'consent',
    'kyc',
    'otp',
    'account-aggregator',
    'file-upload',
    'video-kyc',
    'esign',
    'disbursement',
]

export const ASSET_META: Record<AssetScreenId, { title: string; ack: string }> = {
    'offer': { title: 'Loan Offer', ack: 'Loan offer accepted' },
    'consent': { title: 'Consent', ack: 'Consent recorded' },
    'kyc': { title: 'KYC Verification', ack: 'KYC verified' },
    'otp': { title: 'Mobile Verification', ack: 'Mobile number verified' },
    'account-aggregator': { title: 'Account Aggregator', ack: 'Bank statements fetched' },
    'file-upload': { title: 'Document Upload', ack: 'Documents uploaded' },
    'video-kyc': { title: 'Video KYC', ack: 'Video KYC passed' },
    'esign': { title: 'e-Sign & e-Mandate', ack: 'Loan agreement e-signed' },
    'disbursement': { title: 'Disbursement', ack: 'Loan disbursed' },
}

/** Step number (1-based) of an asset within the journey. */
export function assetStep(id: AssetScreenId): string {
    return `Step ${ASSET_JOURNEY.indexOf(id) + 1} of ${ASSET_JOURNEY.length}`
}

/** Call the mock asset backend. */
export async function callAssetApi(action: string, payload?: any) {
    const res = await fetch('/api/assets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, payload }),
    })
    return res.json()
}
