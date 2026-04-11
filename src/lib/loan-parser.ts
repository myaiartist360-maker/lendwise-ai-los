/**
 * LOAN PARSER — Zero LLM dependency
 * Extracts all loan application fields from free-text using regex + keyword matching.
 * Handles both structured form input and natural language.
 */

export type ParsedLoanData = {
    customerName?: string
    mobileNumber?: string
    email?: string
    dateOfBirth?: string
    age?: number
    loanProduct?: 'Personal Loan' | 'Home Loan' | 'Auto Loan'
    loanAmount?: number
    loanTenureMonths?: number
    loanPurpose?: string
    employmentType?: 'Salaried' | 'Self-Employed'
    monthlyIncome?: number
    annualIncome?: number
    existingEMI?: number
    creditScore?: number
    employerName?: string
}

const SKIP_WORDS = new Set([
    'i', 'the', 'a', 'an', 'my', 'for', 'loan', 'personal', 'home', 'auto',
    'car', 'self', 'employed', 'salaried', 'salary', 'income', 'need', 'want',
    'please', 'help', 'months', 'years', 'lakh', 'rupees', 'amount', 'mobile',
    'number', 'is', 'am', 'name', 'onboard', 'has', 'and', 'with', 'from',
    'bank', 'loan', 'apply', 'applying', 'customer', 'approval', 'total'
])

export function parseLoanInput(text: string): ParsedLoanData {
    const data: ParsedLoanData = {}
    const lower = text.toLowerCase()

    // ── Loan Product ──
    if (/home\s*loan|housing\s*loan|property\s*loan|mortgage/i.test(text)) {
        data.loanProduct = 'Home Loan'
    } else if (/auto\s*loan|car\s*loan|vehicle\s*loan|two\s*wheeler|bike\s*loan/i.test(text)) {
        data.loanProduct = 'Auto Loan'
    } else if (/personal\s*loan/i.test(text)) {
        data.loanProduct = 'Personal Loan'
    }

    // ── Employment Type ──
    if (/self[\s-]employed|business\s*owner|proprietor|freelancer|self\s*business/i.test(text)) {
        data.employmentType = 'Self-Employed'
    } else if (/salaried|employed|working\s*in|works?\s*at|job\s*at/i.test(text)) {
        data.employmentType = 'Salaried'
    }

    // ── Mobile Number (10-digit Indian) ──
    const mobileMatch = text.match(/(?:mobile|phone|contact|mob|ph)?[\s:]*(\+91[\s-]?)?([6-9]\d{9})\b/)
    if (mobileMatch) data.mobileNumber = mobileMatch[2]

    // ── Email ──
    const emailMatch = text.match(/[\w.+-]+@[\w-]+\.[a-zA-Z]{2,}/i)
    if (emailMatch) data.email = emailMatch[0]

    // ── Loan Amount ──
    // Try "X lakh" first (most common natural language)
    const lakhMatch = lower.match(/(\d+(?:\.\d+)?)\s*lakh/i)
    if (lakhMatch) {
        data.loanAmount = Math.round(parseFloat(lakhMatch[1]) * 100000)
    } else {
        // Try number near loan keywords
        const amountMatch = lower.match(
            /(?:loan|need|amount|want(?:s)?|require(?:s)?|borrow|take|of)\s*(?:of\s*|rs\.?\s*|inr\s*|₹\s*)?(\d[\d,]*)/i
        )
        if (amountMatch) {
            data.loanAmount = parseInt(amountMatch[1].replace(/,/g, ''), 10)
        } else {
            // Try ₹ symbol or "Rs" prefix
            const rsMatch = text.match(/(?:₹|rs\.?\s*|inr\s*)(\d[\d,]*)/i)
            if (rsMatch) data.loanAmount = parseInt(rsMatch[1].replace(/,/g, ''), 10)
        }
    }

    // ── Tenure ──
    const tenureMonthMatch = lower.match(/(\d+)\s*(?:months?|emi[s]?)/i)
    if (tenureMonthMatch) {
        data.loanTenureMonths = parseInt(tenureMonthMatch[1], 10)
    } else {
        const tenureYearMatch = lower.match(/(\d+)\s*years?/i)
        if (tenureYearMatch) {
            data.loanTenureMonths = parseInt(tenureYearMatch[1], 10) * 12
        }
    }

    // ── Monthly Income ──
    const incomeMatch = lower.match(
        /(?:salary|income|earning[s]?|earns?|monthly\s*income|monthly\s*salary|net\s*salary|take\s*home)\s*(?:is|of|=)?\s*(?:₹|rs\.?\s*|inr\s*)?(\d[\d,]*)/i
    )
    if (incomeMatch) {
        data.monthlyIncome = parseInt(incomeMatch[1].replace(/,/g, ''), 10)
    } else {
        // "salary 50000" pattern
        const salaryAmt = lower.match(/salary\s+(\d[\d,]{4,})/i)
        if (salaryAmt) data.monthlyIncome = parseInt(salaryAmt[1].replace(/,/g, ''), 10)
    }

    // Derive annualIncome from monthly if available
    if (data.monthlyIncome && !data.annualIncome) {
        data.annualIncome = data.monthlyIncome * 12
    }

    // ── Annual Income (self-employed) ──
    const annualMatch = lower.match(/(?:annual\s*income|yearly\s*income|business\s*income|turnover)\s*(?:is|of|=)?\s*(?:₹|rs\.?\s*)?(\d[\d,]*)/i)
    if (annualMatch) {
        data.annualIncome = parseInt(annualMatch[1].replace(/,/g, ''), 10)
        if (!data.monthlyIncome) data.monthlyIncome = Math.round(data.annualIncome / 12)
    }

    // ── Existing EMI ──
    const emiMatch = lower.match(/(?:existing\s*emi|current\s*emi|emi\s*of|emi\s*(?:is|=|:))\s*(?:₹|rs\.?\s*)?(\d[\d,]*)/i)
    if (emiMatch) data.existingEMI = parseInt(emiMatch[1].replace(/,/g, ''), 10)

    // ── Credit Score / CIBIL ──
    const creditMatch = lower.match(/(?:cibil|credit\s*score|score)\s*(?:is|of|=|:)?\s*(\d{3})/i)
    if (creditMatch) data.creditScore = parseInt(creditMatch[1], 10)

    // ── Age ──
    const ageMatch = lower.match(/(?:age|aged?)\s*(?:is|=|:)?\s*(\d{2})/i)
    if (ageMatch) data.age = parseInt(ageMatch[1], 10)

    // ── Purpose ──
    const purposeMatch = lower.match(/(?:purpose|for|reason)\s*(?:is|of|=|:)?\s*([a-z\s]+?)(?:,|\.|$)/i)
    if (purposeMatch) {
        const p = purposeMatch[1].trim()
        if (p.length > 3 && p.length < 50) data.loanPurpose = p
    }

    // ── Customer Name ── (last resort, capitalized words after noise removal)
    const namePatterns = [
        /(?:name\s*(?:is|:)?|customer\s*(?:name\s*(?:is|:)?)?)\s*([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,3})/m,
        /^([A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,3})\s*,/m,  // "Om Mishra, mobile..."
    ]
    for (const pattern of namePatterns) {
        const match = text.match(pattern)
        if (match) {
            const words = match[1].trim().split(/\s+/).filter(w => !SKIP_WORDS.has(w.toLowerCase()))
            if (words.length >= 1 && words.every(w => /^[A-Z]/.test(w))) {
                data.customerName = words.join(' ')
                break
            }
        }
    }
    // Final fallback: first 2+ consecutive capitalized words at start
    if (!data.customerName) {
        const capMatch = text.match(/^\s*([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)/)
        if (capMatch) {
            const words = capMatch[1].split(/\s+/).filter(w => !SKIP_WORDS.has(w.toLowerCase()))
            if (words.length >= 1) data.customerName = words.join(' ')
        }
    }

    return data
}

/** Merge two ParsedLoanData objects — newer values win, but don't overwrite with undefined */
export function mergeParseData(existing: ParsedLoanData, incoming: ParsedLoanData): ParsedLoanData {
    const result = { ...existing }
    for (const [key, value] of Object.entries(incoming)) {
        if (value !== undefined && value !== null && value !== '') {
            (result as any)[key] = value
        }
    }
    return result
}

/** Check which required fields are still missing */
export function getMissingFields(data: ParsedLoanData): (keyof ParsedLoanData)[] {
    const required: (keyof ParsedLoanData)[] = [
        'loanProduct', 'customerName', 'mobileNumber', 'employmentType',
        'monthlyIncome', 'loanAmount', 'loanTenureMonths'
    ]
    return required.filter(f => !data[f])
}
