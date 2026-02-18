@codedev168/loan-dash

A tiny utility to generate a loan management dashboard HTML layout.

Install

npm install @codedev168/loan-dash

Usage

const { createLoanDashboard } = require('@codedev168/loan-dash');
const html = createLoanDashboard({ title: 'My Loans', loans: [ { id: 'L1', borrower: 'Alice', amount: 1000, status: 'active' } ] });
// write html to a file or send as HTTP response

API

- createLoanDashboard(options): returns an HTML string. Options: title (string), loans (array of {id, borrower, amount, status}).
