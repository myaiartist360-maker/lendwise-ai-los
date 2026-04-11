/**
 * WORKFLOW ENGINE — Zero LLM dependency
 * State machine that manages guided loan onboarding steps.
 * Determines next question, skip logic, and completion state.
 */

import { ParsedLoanData, getMissingFields } from './loan-parser'

export type WorkflowStep = {
    field: keyof ParsedLoanData
    label: string
    question: string
    type: 'choice' | 'text' | 'number'
    options?: string[]
    placeholder?: string
    hint?: string
}

export const WORKFLOW_STEPS: WorkflowStep[] = [
    {
        field: 'loanProduct',
        label: 'Loan Product',
        question: 'What type of loan does the customer need?',
        type: 'choice',
        options: ['Personal Loan', 'Home Loan', 'Auto Loan'],
    },
    {
        field: 'customerName',
        label: 'Customer Name',
        question: "What is the customer's full name?",
        type: 'text',
        placeholder: 'e.g. Rajesh Kumar',
    },
    {
        field: 'mobileNumber',
        label: 'Mobile Number',
        question: "What is the customer's mobile number?",
        type: 'text',
        placeholder: '10-digit mobile number',
        hint: 'Must be a valid 10-digit Indian mobile number',
    },
    {
        field: 'employmentType',
        label: 'Employment Type',
        question: "What is the customer's employment type?",
        type: 'choice',
        options: ['Salaried', 'Self-Employed'],
    },
    {
        field: 'monthlyIncome',
        label: 'Monthly Income',
        question: "What is the customer's monthly income (₹)?",
        type: 'number',
        placeholder: 'e.g. 50000',
        hint: 'For self-employed, enter average monthly income',
    },
    {
        field: 'loanAmount',
        label: 'Loan Amount',
        question: 'How much loan amount does the customer need (₹)?',
        type: 'number',
        placeholder: 'e.g. 500000',
    },
    {
        field: 'loanTenureMonths',
        label: 'Loan Tenure',
        question: 'What is the preferred loan tenure?',
        type: 'choice',
        options: ['12 months', '24 months', '36 months', '48 months', '60 months'],
    },
]

export type WorkflowState = {
    currentStepIndex: number
    isComplete: boolean
    nextStep: WorkflowStep | null
    completedFields: string[]
    missingFields: string[]
    progressPercent: number
}

/**
 * Given the currently collected data, determine where we are in the workflow.
 * Skips steps that already have values (smart skip).
 */
export function getWorkflowState(data: ParsedLoanData): WorkflowState {
    const missingFields = getMissingFields(data)
    const totalSteps = WORKFLOW_STEPS.length
    const completedCount = WORKFLOW_STEPS.filter(s => !missingFields.includes(s.field as any)).length

    // Find the first step that still needs input
    const nextStep = WORKFLOW_STEPS.find(s => missingFields.includes(s.field as any)) ?? null
    const currentStepIndex = nextStep ? WORKFLOW_STEPS.indexOf(nextStep) : WORKFLOW_STEPS.length

    return {
        currentStepIndex,
        isComplete: missingFields.length === 0,
        nextStep,
        completedFields: WORKFLOW_STEPS.filter(s => !missingFields.includes(s.field as any)).map(s => s.label),
        missingFields: missingFields as string[],
        progressPercent: Math.round((completedCount / totalSteps) * 100),
    }
}

/**
 * Parse a user's answer to the current step and return the field+value to store.
 * Handles "24 months" → loanTenureMonths: 24
 */
export function parseStepAnswer(step: WorkflowStep, answer: string): Partial<ParsedLoanData> {
    const cleaned = answer.trim()

    switch (step.field) {
        case 'loanTenureMonths': {
            const months = cleaned.match(/(\d+)/)
            return months ? { loanTenureMonths: parseInt(months[1], 10) } : {}
        }
        case 'monthlyIncome':
        case 'loanAmount': {
            const num = cleaned.replace(/[₹,\s]/g, '')
            const val = parseFloat(num)
            // Handle lakh shorthand
            if (/lakh/i.test(cleaned)) {
                const lakh = parseFloat(num) * 100000
                return { [step.field]: lakh }
            }
            return isNaN(val) ? {} : { [step.field]: val }
        }
        case 'creditScore': {
            const num = parseInt(cleaned, 10)
            return isNaN(num) ? {} : { creditScore: num }
        }
        case 'loanProduct': {
            const valid = ['Personal Loan', 'Home Loan', 'Auto Loan']
            const matched = valid.find(v => v.toLowerCase() === cleaned.toLowerCase()) ?? cleaned
            return { loanProduct: matched as any }
        }
        case 'employmentType': {
            const isSEP = /self[\s-]?employed|business|sep/i.test(cleaned)
            return { employmentType: isSEP ? 'Self-Employed' : 'Salaried' }
        }
        case 'mobileNumber': {
            const digits = cleaned.replace(/\D/g, '').slice(-10)
            return digits.length === 10 ? { mobileNumber: digits } : {}
        }
        default:
            return { [step.field]: cleaned } as any
    }
}

/** Format collected data as a readable summary table */
export function formatCollectedSummary(data: ParsedLoanData): string {
    const rows = [
        ['Loan Product', data.loanProduct],
        ['Customer Name', data.customerName],
        ['Mobile', data.mobileNumber],
        ['Employment', data.employmentType],
        ['Monthly Income', data.monthlyIncome ? `₹${data.monthlyIncome.toLocaleString('en-IN')}` : undefined],
        ['Loan Amount', data.loanAmount ? `₹${data.loanAmount.toLocaleString('en-IN')}` : undefined],
        ['Tenure', data.loanTenureMonths ? `${data.loanTenureMonths} months` : undefined],
        ['Credit Score', data.creditScore?.toString()],
        ['Existing EMI', data.existingEMI ? `₹${data.existingEMI.toLocaleString('en-IN')}/month` : undefined],
    ].filter(([, v]) => v !== undefined && v !== null)

    return rows.map(([k, v]) => `| **${k}** | ${v} |`).join('\n')
}
