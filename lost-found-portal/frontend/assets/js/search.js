// Search and rendering helper
function renderSearchResults(results, container) {
  if (!container) return;
  container.innerHTML = '';
  if (!results.length) {
    container.innerHTML = '<p class="muted">No results found.</p>';
    return;
  }
  results.forEach((report) => {
    const item = document.createElement('article');
    item.className = 'report-item';
    const badge = report.type === 'found' ? 'badge-found' : '';
    item.innerHTML = `
      <div class="report-item-header">
        <div>
          <h3>${report.itemName}</h3>
          <p class="muted">${report.category} • ${report.location}</p>
        </div>
        <div class="action-row">
          <span class="badge ${badge}">${report.status}</span>
          <a class="text-link" href="details.html?id=${report.id}">Details</a>
        </div>
      </div>
      <p>${report.description || ''}</p>
    `;
    container.appendChild(item);
  });
}

function debounce(fn, wait = 300) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), wait);
  };
}

function runSearch() {
  const input = document.getElementById('search-input');
  const category = document.getElementById('category-filter');
  const container = document.getElementById('search-results');
  if (!container) return;
  const query = (input?.value || '').toString().trim().toLowerCase();
  const cat = (category?.value || '').toString().trim();
  let results = getReports().filter((report) => report.status !== 'returned' && report.status !== 'delivered');
  if (query) {
    results = results.filter((r) => (r.itemName || '').toLowerCase().includes(query) || (r.location || '').toLowerCase().includes(query));
  }
  if (cat) {
    results = results.filter((r) => r.category === cat);
  }
  renderSearchResults(results, container);
}

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('search-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      runSearch();
    });
  }
  // run initial search
  runSearch();

  // debounce live search on input for better UX and performance
  const input = document.getElementById('search-input');
  if (input) {
    input.addEventListener('input', debounce(() => runSearch(), 250));
  }
});
