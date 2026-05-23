import { NextResponse } from 'next/server'

/**
 * MOCK ASSET BACKEND
 * Simulates the external systems behind the in-chat asset screens —
 * OTP gateway, Account Aggregator, document store, e-Sign, disbursement.
 * Every action returns deterministic mock data after a small artificial delay.
 */

const delay = (ms: number) => new Promise(r => setTimeout(r, ms))
const ref = (prefix: string) => prefix + '-' + Math.random().toString(36).slice(2, 8).toUpperCase()

export async function POST(req: Request) {
    const { action, payload } = await req.json()
    await delay(700)

    switch (action) {
        case 'send-otp':
            return NextResponse.json({ ok: true, sent: true, hint: 'Demo OTP is 123456' })

        case 'verify-otp': {
            const verified = String(payload?.code || '') === '123456'
            return NextResponse.json({
                ok: verified,
                verified,
                message: verified ? 'Mobile number verified' : 'Incorrect OTP',
            })
        }

        case 'accept-offer':
            return NextResponse.json({ ok: true, reference: ref('OFR') })

        case 'submit-kyc': {
            const pan = String(payload?.pan || '').toUpperCase()
            const panOk = /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(pan)
            return NextResponse.json({
                ok: panOk,
                verified: panOk,
                message: panOk ? 'PAN verified with NSDL' : 'Invalid PAN format (expected ABCDE1234F)',
            })
        }

        case 'fetch-aa': {
            await delay(900)
            return NextResponse.json({
                ok: true,
                accounts: [
                    { bank: 'HDFC Bank', accountNo: 'XXXX4521', type: 'Savings', balance: 184200 },
                    { bank: 'ICICI Bank', accountNo: 'XXXX9870', type: 'Salary', balance: 67500 },
                ],
                summary: { avgMonthlyCredit: 78000, avgMonthlyDebit: 41200, monthsAnalysed: 6, bounces: 0 },
            })
        }

        case 'upload-doc':
            return NextResponse.json({
                ok: true,
                docId: ref('DOC'),
                fileName: payload?.fileName || 'document',
                status: 'PROCESSED',
            })

        case 'complete-video-kyc': {
            await delay(1000)
            return NextResponse.json({ ok: true, status: 'PASSED', agent: 'Auto-VKYC', livenessScore: 0.97 })
        }

        case 'esign':
            return NextResponse.json({ ok: true, signed: true, signId: ref('ESIGN') })

        case 'disburse': {
            await delay(1200)
            return NextResponse.json({
                ok: true,
                status: 'DISBURSED',
                utr: 'UTR' + Date.now().toString().slice(-12),
                date: new Date().toISOString(),
            })
        }

        default:
            return NextResponse.json({ ok: false, error: `Unknown action: ${action}` }, { status: 400 })
    }
}
