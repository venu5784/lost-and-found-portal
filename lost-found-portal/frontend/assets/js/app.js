const STORAGE_KEYS = {
  users: 'lost-found-users',
  reports: 'lost-found-reports',
  claims: 'lost-found-claims',
  currentUser: 'lost-found-current-user',
};

function normalizeEmail(value) {
  return value ? value.toString().trim().toLowerCase() : '';
}

function getUsers() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.users) || '[]');
}

function saveUsers(users) {
  localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
}

function getReports() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.reports) || '[]');
}

function saveReports(reports) {
  localStorage.setItem(STORAGE_KEYS.reports, JSON.stringify(reports));
}

function getClaims() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.claims) || '[]');
}

function saveClaims(claims) {
  localStorage.setItem(STORAGE_KEYS.claims, JSON.stringify(claims));
}

function deleteReport(reportId) {
  const reports = getReports().filter((report) => report.id !== reportId);
  saveReports(reports);
  const claims = getClaims().filter((claim) => claim.reportId !== reportId);
  saveClaims(claims);
}

function deleteUser(userId) {
  const users = getUsers().filter((user) => user.id !== userId);
  saveUsers(users);
}

function getCurrentUser() {
  const user = localStorage.getItem(STORAGE_KEYS.currentUser);
  return user ? JSON.parse(user) : null;
}

function setCurrentUser(user) {
  localStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(user));
}

function clearCurrentUser() {
  localStorage.removeItem(STORAGE_KEYS.currentUser);
}

function getAuthLink() {
  return document.getElementById('auth-link');
}

function isAdminUser(user) {
  return Boolean(user && user.role === 'admin');
}

function updateNav() {
  const user = getCurrentUser();
  const userBadge = document.getElementById('user-badge');
  const authLink = getAuthLink();
  const isHomePage = window.location.pathname.endsWith('index.html') || window.location.pathname === '/' || window.location.pathname.endsWith('/');

  document.querySelectorAll('.top-nav').forEach((nav) => {
    const existingBackButton = nav.querySelector('#back-button');
    if (isHomePage) {
      existingBackButton?.remove();
      return;
    }

    if (!existingBackButton) {
      const backButton = document.createElement('button');
      backButton.id = 'back-button';
      backButton.type = 'button';
      backButton.className = 'back-button';
      backButton.textContent = '← Back';
      backButton.setAttribute('aria-label', 'Go back to the previous page');
      backButton.onclick = () => {
        if (window.history.length > 1) {
          window.history.back();
        } else {
          window.location.href = 'index.html';
        }
      };
      nav.insertBefore(backButton, nav.firstChild);
    }
  });

  // Quick actions: add only when those links aren't already present
  document.querySelectorAll('.top-nav').forEach((nav) => {
    const links = nav.querySelector('.nav-links');
    if (!links) return;
    let quick = links.querySelector('.quick-actions');
    const shouldShow = Boolean(user);
    if (!shouldShow) {
      if (quick) quick.remove();
      return;
    }

    const hasReportLost = !!links.querySelector('a[href="report-lost.html"]');
    const hasReportFound = !!links.querySelector('a[href="report-found.html"]');
    const hasMyReports = !!links.querySelector('a[href="myreports.html"]');

    const parts = [];
    if (!hasReportLost) parts.push('<a class="button button-primary" href="report-lost.html">Report Lost</a>');
    if (!hasReportFound) parts.push('<a class="button button-secondary" href="report-found.html">Report Found</a>');
    if (!hasMyReports) parts.push('<a class="button" href="myreports.html">My Reports</a>');

    if (!parts.length) {
      if (quick) quick.remove();
      return;
    }

    if (!quick) {
      quick = document.createElement('div');
      quick.className = 'quick-actions';
      links.insertBefore(quick, links.firstChild);
    }
    quick.innerHTML = parts.join('');
  });

  if (userBadge) {
    userBadge.textContent = user ? `${user.name}${isAdminUser(user) ? ' (Admin)' : ''}` : 'Guest';
  }

  if (authLink) {
    if (user) {
      authLink.textContent = 'Logout';
      authLink.href = '#';
      authLink.onclick = (event) => {
        event.preventDefault();
        clearCurrentUser();
        window.location.href = 'index.html';
      };
    } else {
      authLink.textContent = 'Login';
      authLink.href = 'login.html';
      authLink.onclick = null;
    }
  }
}

function getInitialSeedReports() {
  return [
    {
      id: crypto.randomUUID(),
      type: 'lost',
      itemName: 'Black wallet',
      category: 'Wallet',
      description: 'Leather wallet with a red card inside.',
      dateLost: '2026-07-20',
      location: 'Central Library',
      contactName: 'Ava',
      contactPhone: '555-0143',
      contactEmail: 'ava@example.com',
      image: '',
      createdBy: 'ava@example.com',
      createdByName: 'Ava',
      status: 'active',
      createdAt: new Date().toISOString(),
    },
    {
      id: crypto.randomUUID(),
      type: 'found',
      itemName: 'Silver phone',
      category: 'Phone',
      description: 'Found near the bus station.',
      dateFound: '2026-07-22',
      location: 'Bus Station',
      contactName: 'Noah',
      contactPhone: '555-0144',
      contactEmail: 'noah@example.com',
      image: '',
      createdBy: 'noah@example.com',
      createdByName: 'Noah',
      status: 'active',
      createdAt: new Date().toISOString(),
    },
    {
      id: crypto.randomUUID(),
      type: 'lost',
      itemName: 'Blue backpack',
      category: 'Bag',
      description: 'Navy backpack with a laptop inside.',
      dateLost: '2026-07-24',
      location: 'City Mall',
      contactName: 'Mina',
      contactPhone: '555-0181',
      contactEmail: 'mina@example.com',
      image: '',
      createdBy: 'mina@example.com',
      createdByName: 'Mina',
      status: 'returned',
      createdAt: new Date().toISOString(),
    },
  ];
}

function ensureSeedData() {
  if (!localStorage.getItem(STORAGE_KEYS.reports)) {
    saveReports(getInitialSeedReports());
  }
  if (!localStorage.getItem(STORAGE_KEYS.users)) {
    saveUsers([
      { id: crypto.randomUUID(), name: 'venu gopal', email: 'm.venugopal5784@gmail.com', password: 'Venugopal@09', role: 'admin' },
      { id: crypto.randomUUID(), name: 'Demo User', email: 'demo@example.com', password: 'demo123', role: 'user' },
    ]);
  }

  const users = getUsers();
  if (!users.some((user) => user.role === 'admin')) {
    users.push({
      id: crypto.randomUUID(),
      name: 'Admin User',
      email: 'm.venugopal5784@gmail.com',
      password: 'Venugopal@09',
      role: 'admin',
    });
    saveUsers(users);
  }

  if (!localStorage.getItem(STORAGE_KEYS.claims)) {
    saveClaims([]);
  }
}

function renderStats() {
  const reports = getReports();
  const users = getUsers();
  const returned = reports.filter((report) => report.status === 'returned').length;

  const reportsEl = document.getElementById('stats-reports');
  const returnedEl = document.getElementById('stats-returned');
  const usersEl = document.getElementById('stats-users');

  if (reportsEl) reportsEl.textContent = reports.length;
  if (returnedEl) returnedEl.textContent = returned;
  if (usersEl) usersEl.textContent = users.length;
}

function renderRecentReports() {
  const container = document.getElementById('recent-reports');
  if (!container) return;
  const reports = getReports().filter((r) => r.status !== 'returned' && r.status !== 'delivered');
  const recent = reports
    .slice()
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 4);

  if (!recent.length) {
    container.innerHTML = '<p class="muted">No recent reports.</p>';
    return;
  }

  container.innerHTML = '';
  recent.forEach((report) => {
    const item = document.createElement('article');
    item.className = 'report-item';
    const badgeClass = report.type === 'found' ? 'badge-found' : '';
    item.innerHTML = `
      <div class="report-item-header">
        <div>
          <h3>${report.itemName}</h3>
          <p class="muted">${report.category || ''} • ${report.location || ''}</p>
        </div>
        <div class="action-row">
          <span class="badge ${badgeClass}">${report.status}</span>
          <a class="text-link" href="details.html?id=${report.id}">Details</a>
        </div>
      </div>
      <p>${report.description || ''}</p>
    `;
    container.appendChild(item);
  });
}

async function loadReportsFromServer() {
  try {
    const resp = await fetch('/api/reports', { cache: 'no-store' });
    if (!resp.ok) return;
    const reports = await resp.json();
    if (Array.isArray(reports) && reports.length) {
      // normalize createdAt for any missing values
      const normalized = reports.map((r) => ({ ...r, createdAt: r.createdAt || new Date().toISOString() }));
      saveReports(normalized);
      renderStats();
      renderRecentReports();
    }
  } catch (err) {
    // server not available — keep using localStorage
  }
}

document.addEventListener('DOMContentLoaded', () => {
  ensureSeedData();
  updateNav();
  renderStats();
  renderRecentReports();
  // try to load latest reports from backend if available
  loadReportsFromServer();
});

// Expose core utilities to `window` for backward compatibility when using modules
window.STORAGE_KEYS = STORAGE_KEYS;
window.normalizeEmail = normalizeEmail;
window.getUsers = getUsers;
window.saveUsers = saveUsers;
window.getReports = getReports;
window.saveReports = saveReports;
window.getClaims = getClaims;
window.saveClaims = saveClaims;
window.deleteReport = deleteReport;
window.deleteUser = deleteUser;
window.getCurrentUser = getCurrentUser;
window.setCurrentUser = setCurrentUser;
window.clearCurrentUser = clearCurrentUser;
window.getAuthLink = getAuthLink;
window.isAdminUser = isAdminUser;
window.updateNav = updateNav;
window.ensureSeedData = ensureSeedData;
window.renderStats = renderStats;
window.renderRecentReports = renderRecentReports;
