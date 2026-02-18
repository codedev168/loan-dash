import Decimal from 'decimal.js';

/**
 * Loan management dashboard utilities for calculating and tracking loans.
 * @module loan-dash
 */

/**
 * Represents a loan with repayment history and current balance.
 */
export interface Loan {
  /**
   * The initial principal amount of the loan.
   */
  principal: Decimal;
  /**
   * Annual interest rate in percentage (e.g., 5 for 5%).
   */
  interestRate: number;
  /**
   * Term of the loan in years.
   */
  termInYears: number;
  /**
   * Monthly payment amount calculated for the loan.
   */
  monthlyPayment: Decimal;
  /**
   * Current remaining balance of the loan.
   */
  balance: Decimal;
  /**
   * History of all repayments made.
   */
  repaymentHistory: Repayment[];
}

/**
 * Represents a single repayment made on a loan.
 */
export interface Repayment {
  /**
   * Date when the repayment was made.
   */
  date: Date;
  /**
   * Amount of the repayment.
   */
  amount: Decimal;
  /**
   * Remaining balance after the repayment.
   */
  remainingBalance: Decimal;
}

/**
 * Summary of a loan's current status.
 */
export interface LoanSummary {
  /**
   * Total amount of payments made so far.
   */
  totalPaymentsMade: number;
  /**
   * Total interest paid so far.
   */
  totalInterestPaid: number;
  /**
   * Current remaining balance of the loan.
   */
  remainingBalance: number;
  /**
   * Estimated number of months remaining to repay the loan.
   */
  monthsRemaining: number;
}

/**
 * Validates loan data before calculations.
 * @param principal - The loan principal amount.
 * @param annualInterestRate - Annual interest rate in percentage.
 * @param termInYears - Loan term in years.
 * @throws {Error} If any loan data is invalid.
 */
function validateLoanData(
  principal: number,
  annualInterestRate: number,
  termInYears: number
): void {
  if (principal <= 0) {
    throw new Error('Principal must be a positive number');
  }
  if (annualInterestRate < 0) {
    throw new Error('Annual interest rate cannot be negative');
  }
  if (termInYears <= 0) {
    throw new Error('Term in years must be a positive number');
  }
}

/**
 * Calculates the monthly payment for a loan.
 * @param principal - The loan principal amount.
 * @param annualInterestRate - Annual interest rate in percentage (e.g., 5 for 5%).
 * @param termInYears - Loan term in years.
 * @returns The calculated monthly payment amount.
 * @throws {Error} If any input is invalid.
 */
export function calculateLoanPayment(
  principal: number,
  annualInterestRate: number,
  termInYears: number
): Decimal {
  validateLoanData(principal, annualInterestRate, termInYears);

  const monthlyRate = new Decimal(annualInterestRate).div(100).div(12);
  const numberOfPayments = termInYears * 12;

  const numerator = monthlyRate.mul(new Decimal(1).plus(monthlyRate).pow(numberOfPayments));
  const denominator = new Decimal(1).plus(monthlyRate).pow(numberOfPayments).minus(1);
  const monthlyPayment = new Decimal(principal).mul(numerator).div(denominator);

  return monthlyPayment;
}

/**
 * Creates a new loan object with calculated monthly payment.
 * @param principal - The loan principal amount.
 * @param annualInterestRate - Annual interest rate in percentage.
 * @param termInYears - Loan term in years.
 * @returns A new Loan object.
 * @throws {Error} If any input is invalid.
 */
export function createLoan(
  principal: number,
  annualInterestRate: number,
  termInYears: number
): Loan {
  const monthlyPayment = calculateLoanPayment(principal, annualInterestRate, termInYears);
  return {
    principal: new Decimal(principal),
    interestRate: annualInterestRate,
    termInYears,
    monthlyPayment,
    balance: new Decimal(principal),
    repaymentHistory: []
  };
}

/**
 * Records a repayment for a loan and returns a new loan object with updated balance.
 * @param loan - The loan object to update.
 * @param paymentAmount - The amount of the repayment.
 * @param date - The date when the repayment was made.
 * @returns A new Loan object with updated balance and repayment history.
 * @throws {Error} If payment amount is invalid, loan is already fully repaid, or date is in the future.
 */
export function trackRepayment(
  loan: Loan,
  paymentAmount: number,
  date: Date
): Loan {
  if (paymentAmount <= 0) {
    throw new Error('Payment amount must be positive');
  }
  if (loan.balance.lessThanOrEqualTo(0)) {
    throw new Error('Loan is already fully repaid');
  }

  const now = new Date();
  if (date > now) {
    throw new Error('Repayment date cannot be in the future');
  }

  const amountApplied = new Decimal(paymentAmount).min(loan.balance);
  const newBalance = loan.balance.sub(amountApplied);

  const repayment: Repayment = {
    date,
    amount: new Decimal(paymentAmount),
    remainingBalance: newBalance
  };

  return {
    ...loan,
    balance: newBalance,
    repaymentHistory: [...loan.repaymentHistory, repayment]
  };
}

/**
 * Generates a summary of the loan's current status.
 * @param loan - The loan object to summarize.
 * @returns A LoanSummary object with current loan statistics.
 */
export function generateLoanSummary(loan: Loan): LoanSummary {
  const totalPayments = loan.repaymentHistory.reduce(
    (sum, repayment) => sum.plus(repayment.amount),
    new Decimal(0)
  );
  const totalPrincipalPaid = loan.principal.sub(loan.balance);
  const totalInterestPaid = totalPayments.sub(totalPrincipalPaid);
  const monthsRemaining = loan.balance.greaterThan(0) 
    ? Math.ceil(loan.balance.div(loan.monthlyPayment).toNumber())
    : 0;

  return {
    totalPaymentsMade: totalPayments.toNumber(),
    totalInterestPaid: totalInterestPaid.toNumber(),
    remainingBalance: loan.balance.toNumber(),
    monthsRemaining
  };
}