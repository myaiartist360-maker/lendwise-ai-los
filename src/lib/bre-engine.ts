/**
 * BUSINESS RULES ENGINE — Zero LLM dependency
 * Evaluates loan eligibility based on policy rules defined in YAML frontmatter of .md files.
 * Returns structured PASS/FAIL/WARN results per rule — instantly.
 */

import { ParsedLoanData } from './loan-parser'

export type RuleStatus = 'PASS' | 'FAIL' | 'WARN' | 'SKIP'

export type RuleResult = {
    rule: string
    status: RuleStatus
    detail: string
    value?: string | number
    threshold?: string | number
}

export type EligibilityVerdict = 'APPROVED' | 'REFER' | 'DECLINED' | 'INCOMPLETE'

export type BREResult = {
    verdict: EligibilityVerdict
    score: number            // 0–100 eligibility score
    rules: RuleResult[]
    emi?: number
    totalPayment?: number
    totalInterest?: number
    interestRate?: number
    maxEligibleAmount?: number
    foir?: number            // Fixed Obligation to Income Ratio
    summaryLines: string[]   // for LLM narrative — structured bullets, not prose
}

// ── Policy rules per product (loaded from code — mirrors .md policy files) ──
type ProductPolicy = {
    minAmountSalaried: number
    maxAmountSalaried: number
    minAmountSEP: number
    maxAmountSEP: number
    minTenureMonths: number
    maxTenureMonths: number
    minIncomeSalaried: number
    minIncomeSEP: number       // annual
    minCreditScoreSalaried: number
    minCreditScoreSEP: number
    maxFOIRSalaried: number    // 0.50 = 50%
    maxFOIRSEP: number
    baseRateSalaried: number   // annual %
    baseRateSEP: number
    autoApproveMinScore: number
    referMinScore: number
}

const POLICIES: Record<string, ProductPolicy> = {
    'Personal Loan': {
        minAmountSalaried: 50000, maxAmountSalaried: 2500000,
        minAmountSEP: 50000, maxAmountSEP: 2000000,
        minTenureMonths: 12, maxTenureMonths: 60,
        minIncomeSalaried: 25000, minIncomeSEP: 300000,
        minCreditScoreSalaried: 700, minCreditScoreSEP: 720,
        maxFOIRSalaried: 0.50, maxFOIRSEP: 0.45,
        baseRateSalaried: 10.5, baseRateSEP: 13.5,
        autoApproveMinScore: 750, referMinScore: 650,
    },
    'Home Loan': {
        minAmountSalaried: 500000, maxAmountSalaried: 75000000,
        minAmountSEP: 500000, maxAmountSEP: 50000000,
        minTenureMonths: 60, maxTenureMonths: 300,
        minIncomeSalaried: 35000, minIncomeSEP: 500000,
        minCreditScoreSalaried: 700, minCreditScoreSEP: 700,
        maxFOIRSalaried: 0.50, maxFOIRSEP: 0.50,
        baseRateSalaried: 8.5, baseRateSEP: 9.5,
        autoApproveMinScore: 750, referMinScore: 650,
    },
    'Auto Loan': {
        minAmountSalaried: 100000, maxAmountSalaried: 10000000,
        minAmountSEP: 100000, maxAmountSEP: 7500000,
        minTenureMonths: 12, maxTenureMonths: 84,
        minIncomeSalaried: 20000, minIncomeSEP: 240000,
        minCreditScoreSalaried: 680, minCreditScoreSEP: 700,
        maxFOIRSalaried: 0.55, maxFOIRSEP: 0.50,
        baseRateSalaried: 8.5, baseRateSEP: 10.5,
        autoApproveMinScore: 730, referMinScore: 640,
    },
}

// ── EMI Calculation ──
export function calculateEMI(principal: number, annualRate: number, tenureMonths: number) {
    const r = annualRate / 12 / 100
    if (r === 0) {
        const emi = principal / tenureMonths
        return { emi: Math.round(emi), totalPayment: Math.round(emi * tenureMonths), totalInterest: 0 }
    }
    const emi = principal * r * Math.pow(1 + r, tenureMonths) / (Math.pow(1 + r, tenureMonths) - 1)
    return {
        emi: Math.round(emi),
        totalPayment: Math.round(emi * tenureMonths),
        totalInterest: Math.round(emi * tenureMonths - principal),
    }
}

function formatINR(n: number) {
    return '₹' + n.toLocaleString('en-IN')
}

// ── Main BRE Evaluation ──
export function evaluateLoanApplication(data: ParsedLoanData): BREResult {
    const rules: RuleResult[] = []
    const summaryLines: string[] = []

    const isSEP = data.employmentType === 'Self-Employed'
    const policy = data.loanProduct ? POLICIES[data.loanProduct] : null

    if (!policy || !data.loanProduct) {
        return {
            verdict: 'INCOMPLETE',
            score: 0,
            rules: [{ rule: 'Loan Product', status: 'SKIP', detail: 'No loan product selected yet' }],
            summaryLines: ['Loan product not selected yet.'],
        }
    }

    const monthlyIncome = data.monthlyIncome ?? 0
    const annualIncome = data.annualIncome ?? (monthlyIncome * 12)
    const loanAmount = data.loanAmount ?? 0
    const tenure = data.loanTenureMonths ?? 0
    const existingEMI = data.existingEMI ?? 0
    const creditScore = data.creditScore

    const minIncome = isSEP ? policy.minIncomeSEP : policy.minIncomeSalaried
    const maxFOIR = isSEP ? policy.maxFOIRSEP : policy.maxFOIRSalaried
    const minCredit = isSEP ? policy.minCreditScoreSEP : policy.minCreditScoreSalaried
    const minAmt = isSEP ? policy.minAmountSEP : policy.minAmountSalaried
    const maxAmt = isSEP ? policy.maxAmountSalaried : policy.maxAmountSEP
    const baseRate = isSEP ? policy.baseRateSEP : policy.baseRateSalaried

    // ── Rule 1: Minimum Income ──
    const incomeToCheck = isSEP ? annualIncome : monthlyIncome
    const incomeLabel = isSEP ? 'Annual income' : 'Monthly income'
    const incomeOk = incomeToCheck >= minIncome
    rules.push({
        rule: 'Minimum Income',
        status: incomeOk ? 'PASS' : 'FAIL',
        detail: incomeOk
            ? `${incomeLabel} ${formatINR(incomeToCheck)} meets minimum ${formatINR(minIncome)}`
            : `${incomeLabel} ${formatINR(incomeToCheck)} is below minimum ${formatINR(minIncome)}`,
        value: incomeToCheck,
        threshold: minIncome,
    })

    // ── Rule 2: Loan Amount Range ──
    const amountOk = loanAmount >= minAmt && loanAmount <= maxAmt
    const amountWarn = loanAmount > maxAmt
    rules.push({
        rule: 'Loan Amount Range',
        status: loanAmount === 0 ? 'SKIP' : amountOk ? 'PASS' : amountWarn ? 'FAIL' : 'WARN',
        detail: loanAmount === 0
            ? 'Loan amount not provided'
            : amountOk
                ? `${formatINR(loanAmount)} within ${formatINR(minAmt)}–${formatINR(maxAmt)} range`
                : `${formatINR(loanAmount)} exceeds max limit of ${formatINR(maxAmt)} for ${data.loanProduct}`,
        value: loanAmount,
    })

    // ── Rule 3: Eligible Loan Amount (income multiple) ──
    const maxByIncome = isSEP
        ? Math.round(annualIncome * 1.5)
        : Math.round(monthlyIncome * 20)
    const maxEligibleAmount = Math.min(maxByIncome, maxAmt)
    const eligibleAmountOk = loanAmount <= maxEligibleAmount
    rules.push({
        rule: 'Eligible Loan Amount',
        status: loanAmount === 0 ? 'SKIP' : eligibleAmountOk ? 'PASS' : 'WARN',
        detail: loanAmount === 0
            ? 'Loan amount not provided'
            : eligibleAmountOk
                ? `${formatINR(loanAmount)} within eligible limit ${formatINR(maxEligibleAmount)}`
                : `${formatINR(loanAmount)} exceeds eligible limit of ${formatINR(maxEligibleAmount)}. Suggest reducing to ${formatINR(maxEligibleAmount)}`,
        value: loanAmount,
        threshold: maxEligibleAmount,
    })

    // ── Rule 4: Tenure Range ──
    const tenureOk = tenure >= policy.minTenureMonths && tenure <= policy.maxTenureMonths
    rules.push({
        rule: 'Tenure Range',
        status: tenure === 0 ? 'SKIP' : tenureOk ? 'PASS' : 'FAIL',
        detail: tenure === 0
            ? 'Tenure not provided'
            : tenureOk
                ? `${tenure} months within ${policy.minTenureMonths}–${policy.maxTenureMonths} months range`
                : `${tenure} months is outside allowed range ${policy.minTenureMonths}–${policy.maxTenureMonths} months`,
        value: tenure,
    })

    // ── Rule 5: EMI & FOIR ──
    let emiResult = undefined
    let foir = 0
    if (loanAmount > 0 && tenure > 0) {
        emiResult = calculateEMI(loanAmount, baseRate, tenure)
        const totalEMI = emiResult.emi + existingEMI
        foir = monthlyIncome > 0 ? totalEMI / monthlyIncome : 0
        const foirOk = foir <= maxFOIR
        rules.push({
            rule: 'FOIR (Debt-to-Income)',
            status: foirOk ? 'PASS' : foir <= maxFOIR + 0.05 ? 'WARN' : 'FAIL',
            detail: foirOk
                ? `FOIR ${(foir * 100).toFixed(1)}% ≤ limit ${(maxFOIR * 100).toFixed(0)}% ✓ (EMI ₹${emiResult.emi.toLocaleString('en-IN')} + existing ₹${existingEMI.toLocaleString('en-IN')})`
                : `FOIR ${(foir * 100).toFixed(1)}% exceeds ${(maxFOIR * 100).toFixed(0)}% limit. Reduce EMI burden.`,
            value: `${(foir * 100).toFixed(1)}%`,
            threshold: `${(maxFOIR * 100).toFixed(0)}%`,
        })
    }

    // ── Rule 6: Credit Score ──
    if (creditScore !== undefined) {
        const scoreOk = creditScore >= minCredit
        const scoreWarn = !scoreOk && creditScore >= policy.referMinScore
        rules.push({
            rule: 'Credit Score (CIBIL)',
            status: scoreOk ? 'PASS' : scoreWarn ? 'WARN' : 'FAIL',
            detail: scoreOk
                ? `Score ${creditScore} meets minimum ${minCredit}`
                : scoreWarn
                    ? `Score ${creditScore} is borderline (minimum ${minCredit}). Refer to credit committee.`
                    : `Score ${creditScore} below minimum ${minCredit}. Application likely declined.`,
            value: creditScore,
            threshold: minCredit,
        })
    }

    // ── Calculate Verdict & Score ──
    const failCount = rules.filter(r => r.status === 'FAIL').length
    const warnCount = rules.filter(r => r.status === 'WARN').length
    const passCount = rules.filter(r => r.status === 'PASS').length
    const totalChecked = failCount + warnCount + passCount

    let score = totalChecked > 0 ? Math.round((passCount / totalChecked) * 100) : 0
    // Bonus for high credit score
    if (creditScore && creditScore >= policy.autoApproveMinScore) score = Math.min(100, score + 10)

    let verdict: EligibilityVerdict
    if (failCount > 0) {
        verdict = 'DECLINED'
    } else if (warnCount > 0) {
        verdict = 'REFER'
    } else if (passCount >= 3) {
        verdict = 'APPROVED'
    } else {
        verdict = 'INCOMPLETE'
    }

    // ── Summary Lines for LLM ──
    summaryLines.push(`Customer: ${data.customerName ?? 'Unknown'}, Mobile: ${data.mobileNumber ?? '-'}`)
    summaryLines.push(`Product: ${data.loanProduct}, Employment: ${data.employmentType ?? '-'}`)
    summaryLines.push(`Income: ${formatINR(monthlyIncome)}/month, Loan: ${formatINR(loanAmount)}, Tenure: ${tenure} months`)
    if (emiResult) summaryLines.push(`EMI: ${formatINR(emiResult.emi)}/month @ ${baseRate}% p.a., Total: ${formatINR(emiResult.totalPayment)}`)
    if (foir) summaryLines.push(`FOIR: ${(foir * 100).toFixed(1)}% (limit: ${(maxFOIR * 100).toFixed(0)}%)`)
    summaryLines.push(`Max eligible: ${formatINR(maxEligibleAmount)}`)
    summaryLines.push(`Rules: ${passCount} PASS, ${warnCount} WARN, ${failCount} FAIL`)
    summaryLines.push(`Verdict: ${verdict}`)

    return {
        verdict,
        score,
        rules,
        emi: emiResult?.emi,
        totalPayment: emiResult?.totalPayment,
        totalInterest: emiResult?.totalInterest,
        interestRate: baseRate,
        maxEligibleAmount,
        foir,
        summaryLines,
    }
}
