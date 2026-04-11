# Loan Onboarding Guided Workflow

This file defines the step-by-step guided conversation that runs WITHOUT any LLM calls.
The chat assistant reads this file and presents each step as an interactive question.

---

## steps

### step_1
- id: loan_product
- question: What type of loan does the customer need?
- type: choice
- options: Personal Loan, Home Loan, Auto Loan
- field: loanProduct
- required: true

### step_2
- id: customer_name
- question: What is the customer's full name?
- type: text
- placeholder: Enter full name as per ID proof
- field: customerName
- required: true

### step_3
- id: mobile_number
- question: What is the customer's mobile number?
- type: text
- placeholder: 10-digit mobile number
- field: mobileNumber
- required: true

### step_4
- id: employment_type
- question: What is the customer's employment type?
- type: choice
- options: Salaried, Self-Employed
- field: employmentType
- required: true

### step_5
- id: monthly_income
- question: What is the customer's monthly income (₹)?
- type: text
- placeholder: e.g. 50000
- field: monthlyIncome
- required: true

### step_6
- id: loan_amount
- question: How much loan amount does the customer need (₹)?
- type: text
- placeholder: e.g. 500000
- field: loanAmount
- required: true

### step_7
- id: loan_tenure
- question: What is the preferred loan tenure (in months)?
- type: choice
- options: 12, 24, 36, 48, 60
- field: loanTenure
- required: true

---

## completion_message

Thank you! Here's the customer information collected:

- **Name**: {customerName}
- **Mobile**: {mobileNumber}
- **Loan Product**: {loanProduct}
- **Employment**: {employmentType}
- **Monthly Income**: ₹{monthlyIncome}
- **Loan Amount**: ₹{loanAmount}
- **Tenure**: {loanTenure} months

I'll now check eligibility against our credit policies. You can also type additional details or ask me anything.

---

## smart_parse_rules

If the user provides multiple details in one message, extract all available fields automatically:
- Names: Look for proper nouns (capitalized words)
- Mobile: Look for 10-digit numbers
- Salary/Income: Look for numbers near keywords like "salary", "income", "earning"
- Loan Amount: Look for numbers near keywords like "loan", "need", "amount", "lakh"
- Tenure: Look for numbers near "months", "years", "tenure"
- Employment: Look for "salaried", "self-employed", "business", "employed"
- Loan Type: Look for "personal", "home", "auto", "car", "housing", "vehicle"

Skip any steps where data has already been provided.
