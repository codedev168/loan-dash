import assert from 'node:assert/strict';
import { createLoanDashboard } from '../src/index.js';

function runTests(){
  // Test default output
  const htmlDefault = createLoanDashboard();
  assert(htmlDefault.includes('<h1>Loan Dashboard</h1>'), 'Default title missing');
  assert(htmlDefault.includes('<table>'), 'Table missing');

  // Test custom title with escaping
  const htmlTitle = createLoanDashboard({ title: '<Test & "Name">' });
  assert(htmlTitle.includes('&lt;Test &amp; &quot;Name&quot;&gt;'), 'Title not escaped properly');

  // Test loans rendering and escaping
  const loans = [{ id: '1', borrower: '<Alice & Bob>', amount: 1234.5, status: 'active' }];
  const htmlLoans = createLoanDashboard({ title: 'T', loans });
  assert(htmlLoans.includes('&lt;Alice &amp; Bob&gt;'), 'Borrower not escaped');
  assert(htmlLoans.includes('1234.5'), 'Amount missing or incorrect');
  // Ensure one row for the loan in tbody
  const tbodyMatch = htmlLoans.match(/<tbody>([\s\S]*?)<\/tbody>/);
  assert(tbodyMatch, 'tbody not found');
  const tbody = tbodyMatch[1];
  const trCount = (tbody.match(/<tr>/g) || []).length;
  assert.strictEqual(trCount, 1, 'Expected one <tr> in tbody');

  // Test empty loans yields empty tbody
  const htmlEmpty = createLoanDashboard({ loans: [] });
  const tbodyEmpty = htmlEmpty.match(/<tbody>([\s\S]*?)<\/tbody>/)[1];
  // should not contain any <tr> for rows
  assert.strictEqual((tbodyEmpty.match(/<tr>/g) || []).length, 0, 'Expected no rows for empty loans');

  console.log('All tests passed');
}

runTests();
