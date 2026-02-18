// Minimal loan dashboard generator

function escapeHtml(s){
  return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function createLoanDashboard(options = {}){
  const { title = 'Loan Dashboard', loans = [] } = options;
  const rows = loans.map(l => `\n    <tr>\n      <td>${escapeHtml(l.id || '')}</td>\n      <td>${escapeHtml(l.borrower || '')}</td>\n      <td>${escapeHtml(String(l.amount || ''))}</td>\n      <td>${escapeHtml(l.status || '')}</td>\n    </tr>`).join('');

  return `<!doctype html>\n<html>\n<head>\n<meta charset="utf-8">\n<title>${escapeHtml(title)}</title>\n<style>table{border-collapse:collapse;width:100%}td,th{border:1px solid #ddd;padding:8px}th{background:#f4f4f4}</style>\n</head>\n<body>\n<h1>${escapeHtml(title)}</h1>\n<table>\n  <thead>\n    <tr><th>ID</th><th>Borrower</th><th>Amount</th><th>Status</th></tr>\n  </thead>\n  <tbody>${rows}\n  </tbody>\n</table>\n</body>\n</html>`;
}

export { createLoanDashboard };
