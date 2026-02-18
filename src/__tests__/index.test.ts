import { describe, it, expect, vi } from 'vitest';
import { 
  calculateLoanPayment, 
  createLoan, 
  trackRepayment, 
  generateLoanSummary 
} from '../index.js';

describe('calculateLoanPayment', () => {
  it('should calculate correct monthly payment for valid inputs', () => {
    const principal = 1000;
    const annualRate = 12;
    const term = 1;
    const expected = 88.85;
    expect(calculateLoanPayment(principal, annualRate, term)).toBe(expected);
  });

  it('should throw error for invalid principal', () => {
    expect(() => calculateLoanPayment(0, 5, 10)).toThrow('Principal must be a positive number');
    expect(() => calculateLoanPayment(-1000, 5, 10)).toThrow('Principal must be a positive number');
  });

  it('should throw error for negative interest rate', () => {
    expect(() => calculateLoanPayment(1000, -5, 10)).toThrow('Annual interest rate cannot be negative');
  });

  it('should throw error for invalid term', () => {
    expect(() => calculateLoanPayment(1000, 5, 0)).toThrow('Term in years must be a positive number');
    expect(() => calculateLoanPayment(1000, 5, -10)).toThrow('Term in years must be a positive number');
  });

  it('should handle zero interest rate correctly', () => {
    const principal = 1000;
    const annualRate = 0;
    const term = 1;
    const expected = 1000 / 12;
    expect(calculateLoanPayment(principal, annualRate, term)).toBeCloseTo(expected, 2);
  });
});

describe('createLoan', () => {
  it('should create a loan object with correct initial values', () => {
    const loan = createLoan(1000, 12, 1);
    expect(loan.principal).toBe(1000);
    expect(loan.interestRate).toBe(12);
    expect(loan.termInYears).toBe(1);
    expect(loan.monthlyPayment).toBe(88.85);
    expect(loan.balance).toBe(1000);
    expect(loan.repaymentHistory).toEqual([]);
  });

  it('should inherit validation from calculateLoanPayment', () => {
    expect(() => createLoan(0, 5, 10)).toThrow('Principal must be a positive number');
    expect(() => createLoan(1000, -5, 10)).toThrow('Annual interest rate cannot be negative');
    expect(() => createLoan(1000, 5, 0)).toThrow('Term in years must be a positive number');
  });
});

describe('trackRepayment', () => {
  it('should throw error if payment amount is non-positive', () => {
    const loan = createLoan(1000, 12, 1);
    expect(() => trackRepayment(loan, 0, new Date())).toThrow('Payment amount must be positive');
    expect(() => trackRepayment(loan, -50, new Date())).toThrow('Payment amount must be positive');
  });

  it('should throw error if loan is already fully repaid', () => {
    const loan = createLoan(1000, 12, 1);
    const paidLoan = trackRepayment(loan, 1000, new Date());
    expect(() => trackRepayment(paidLoan, 50, new Date())).toThrow('Loan is already fully repaid');
  });

  it('should update balance and repayment history correctly for valid payment', () => {
    const loan = createLoan(1000, 12, 1);
    const date = new Date();
    const updatedLoan = trackRepayment(loan, 200, date);
    expect(updatedLoan.balance).toBe(800);
    expect(updatedLoan.repaymentHistory).toHaveLength(1);
    expect(updatedLoan.repaymentHistory[0].date).toEqual(date);
    expect(updatedLoan.repaymentHistory[0].amount).toBe(200);
    expect(updatedLoan.repaymentHistory[0].remainingBalance).toBe(800);
  });

  it('should cap payment at remaining balance', () => {
    const loan = createLoan(1000, 12, 1);
    const date = new Date();
    const updatedLoan = trackRepayment(loan, 1500, date);
    expect(updatedLoan.balance).toBe(0);
    expect(updatedLoan.repaymentHistory[0].remainingBalance).toBe(0);
  });

  it('should maintain original loan object immutability', () => {
    const loan = createLoan(1000, 12, 1);
    const date = new Date();
    const updatedLoan = trackRepayment(loan, 200, date);
    expect(loan.balance).toBe(1000);
    expect(loan.repaymentHistory).toHaveLength(0);
    expect(updatedLoan).not.toBe(loan);
  });

  it('should handle multiple repayments correctly', () => {
    const loan = createLoan(1000, 12, 1);
    const date1 = new Date();
    const date2 = new Date();
    let updatedLoan = trackRepayment(loan, 200, date1);
    updatedLoan = trackRepayment(updatedLoan, 300, date2);
    expect(updatedLoan.balance).toBe(500);
    expect(updatedLoan.repaymentHistory).toHaveLength(2);
    expect(updatedLoan.repaymentHistory[0].date).toEqual(date1);
    expect(updatedLoan.repaymentHistory[1].date).toEqual(date2);
  });
});

describe('generateLoanSummary', () => {
  it('should return correct summary for loan with no repayments', () => {
    const loan = createLoan(1000, 12, 1);
    const summary = generateLoanSummary(loan);
    expect(summary.totalPaymentsMade).toBe(0);
    expect(summary.totalInterestPaid).toBe(0);
    expect(summary.remainingBalance).toBe(1000);
    expect(summary.monthsRemaining).toBe(12);
  });

  it('should calculate correct totals after some repayments', () => {
    const loan = createLoan(1000, 12, 1);
    const date1 = new Date();
    const date2 = new Date();
    let updatedLoan = trackRepayment(loan, 200, date1);
    updatedLoan = trackRepayment(updatedLoan, 300, date2);
    const summary = generateLoanSummary(updatedLoan);
    expect(summary.totalPaymentsMade).toBe(500);
    expect(summary.totalInterestPaid).toBe(0);
    expect(summary.remainingBalance).toBe(500);
    expect(summary.monthsRemaining).toBe(Math.ceil(500 / 88.85));
  });

  it('should return zero months remaining for fully repaid loan', () => {
    const loan = createLoan(1000, 12, 1);
    const date = new Date();
    const updatedLoan = trackRepayment(loan, 1000, date);
    const summary = generateLoanSummary(updatedLoan);
    expect(summary.remainingBalance).toBe(0);
    expect(summary.monthsRemaining).toBe(0);
  });

  it('should handle partial repayment with remaining balance', () => {
    const loan = createLoan(1000, 12, 1);
    const date = new Date();
    const updatedLoan = trackRepayment(loan, 500, date);
    const summary = generateLoanSummary(updatedLoan);
    expect(summary.remainingBalance).toBe(500);
    expect(summary.monthsRemaining).toBe(Math.ceil(500 / 88.85));
  });

  it('should correctly calculate interest paid when multiple repayments exist', () => {
    const loan = createLoan(1000, 12, 1);
    const date1 = new Date();
    const date2 = new Date();
    let updatedLoan = trackRepayment(loan, 200, date1);
    updatedLoan = trackRepayment(updatedLoan, 300, date2);
    const summary = generateLoanSummary(updatedLoan);
    expect(summary.totalPaymentsMade).toBe(500);
    expect(summary.totalInterestPaid).toBe(0);
  });
});