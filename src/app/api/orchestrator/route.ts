import { NextResponse } from 'next/server'

export async function POST(req: Request) {
    try {
        const { applicationId, data } = await req.json()

        // 1. Simulate BRE Execution
        const breResults = {
            score: 750,
            passed: true,
            remarks: "Met all conditions for Personal Loan",
            evaluations: [
                { rule: "Minimum Income", status: "PASS", detail: "Income > 50000" },
                { rule: "Employment verified", status: "PASS", detail: "Status is Employed" },
            ]
        }

        if (!breResults.passed) {
            return NextResponse.json({
                status: 'REJECTED',
                message: 'Application failed business rules validation.',
                breResults
            })
        }

        // 2. Simulate API Orchestration (e.g. calling external credit bureau, compliance checks)
        const apiOrchestrationLogs = [
            { connector: "Equifax Credit Pull", status: 200, durationMs: 450 },
            { connector: "KYC Verification API", status: 200, durationMs: 1200 },
            { connector: "AML Sanctions Check", status: 200, durationMs: 310 },
        ]

        // 3. Save Final State
        const finalDecision = {
            applicationId,
            status: 'APPROVED',
            approvedAmount: data?.loanAmount || 10000,
            decisionDate: new Date().toISOString()
        }

        return NextResponse.json({
            success: true,
            message: 'Workflow executed successfully',
            finalDecision,
            breResults,
            apiOrchestrationLogs
        })
    } catch (error) {
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
