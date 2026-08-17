const reportForm = document.getElementById('report-form');
const formMessage = document.getElementById('form-message');
let editingReportId = null;

function showFormMessage(message, isError = false) {
  if (!formMessage) return;
  formMessage.textContent = message;
  formMessage.style.color = isError ? '#dc2626' : '#0f766e';
}

function getEditReportId() {
  const params = new URLSearchParams(window.location.search);
  return params.get('edit');
}

function populateEditForm(report) {
  if (!reportForm || !report) return;
  reportForm.querySelector('[name="itemName"]').value = report.itemName || '';
  reportForm.querySelector('[name="category"]').value = report.category || 'Wallet';
  reportForm.querySelector('[name="description"]').value = report.description || '';
  reportForm.querySelector('[name="location"]').value = report.location || '';
  reportForm.querySelector('[name="contactName"]').value = report.contactName || '';
  reportForm.querySelector('[name="contactPhone"]').value = report.contactPhone || '';
  reportForm.querySelector('[name="contactEmail"]').value = report.contactEmail || '';
  const dateField = report.type === 'found' ? reportForm.querySelector('[name="dateFound"]') : reportForm.querySelector('[name="dateLost"]');
  if (dateField) dateField.value = report.type === 'found' ? report.dateFound || '' : report.dateLost || '';
  const previewImage = document.getElementById('image-preview');
  if (previewImage) {
    previewImage.src = report.image || 'images/placeholder.svg';
  }

  const heading = document.querySelector('.section-heading h1');
  if (heading) {
    heading.textContent = report.type === 'found' ? 'Edit found item report' : 'Edit lost item report';
  }

  const submitButton = reportForm.querySelector('button[type="submit"]');
  if (submitButton) {
    submitButton.textContent = 'Update report';
  }
}

function loadEditReport() {
  const editId = getEditReportId();
  if (!editId || !reportForm) return;
  const report = getReports().find((entry) => entry.id === editId);
  const currentUser = getCurrentUser();
  if (!report || !currentUser || normalizeEmail(report.createdBy) !== normalizeEmail(currentUser.email)) {
    return;
  }
  if (report.type !== reportForm.dataset.type) {
    return;
  }

  editingReportId = editId;
  populateEditForm(report);
}

async function handleReportSubmit(event) {
  event.preventDefault();

  const currentUser = getCurrentUser();
  if (!currentUser) {
    showFormMessage('Please log in before submitting a report.', true);
    window.location.href = 'login.html';
    return;
  }

  const formData = new FormData(reportForm);
  const imagePreview = document.getElementById('image-preview');
  const reportType = reportForm.dataset.type || 'lost';
  const dateValue = reportType === 'found'
    ? formData.get('dateFound')?.toString().trim() || ''
    : formData.get('dateLost')?.toString().trim() || '';

  const reports = getReports();
  const imageValue = imagePreview?.src || '';

  if (editingReportId) {
    const reportIndex = reports.findIndex((entry) => entry.id === editingReportId);
    if (reportIndex === -1) {
      showFormMessage('Unable to find the report to update.', true);
      return;
    }

    const existingReport = reports[reportIndex];
    reports[reportIndex] = {
      ...existingReport,
      itemName: formData.get('itemName')?.toString().trim() || '',
      category: formData.get('category')?.toString() || '',
      description: formData.get('description')?.toString().trim() || '',
      dateLost: reportType === 'lost' ? dateValue : existingReport.dateLost,
      dateFound: reportType === 'found' ? dateValue : existingReport.dateFound,
      location: formData.get('location')?.toString().trim() || '',
      contactName: formData.get('contactName')?.toString().trim() || '',
      contactPhone: formData.get('contactPhone')?.toString().trim() || '',
      contactEmail: formData.get('contactEmail')?.toString().trim() || '',
      image: imageValue || existingReport.image || '',
    };
    saveReports(reports);
    showFormMessage('Report updated successfully.');
    window.location.href = 'myreports.html';
    return;
  }

  const report = {
    id: crypto.randomUUID(),
    type: reportType,
    itemName: formData.get('itemName')?.toString().trim() || '',
    category: formData.get('category')?.toString() || '',
    description: formData.get('description')?.toString().trim() || '',
    dateLost: reportType === 'lost' ? dateValue : '',
    dateFound: reportType === 'found' ? dateValue : '',
    location: formData.get('location')?.toString().trim() || '',
    contactName: formData.get('contactName')?.toString().trim() || '',
    contactPhone: formData.get('contactPhone')?.toString().trim() || '',
    contactEmail: formData.get('contactEmail')?.toString().trim() || '',
    image: imageValue || '',
    createdBy: normalizeEmail(currentUser.email),
    createdByName: currentUser.name,
    status: 'active',
    createdAt: new Date().toISOString(),
  };

  // Try sending to backend API; fallback to localStorage on failure
  try {
    const res = await fetch('/api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(report),
    });

    if (res.ok) {
      showFormMessage('Report submitted successfully.');
      reportForm.reset();
      if (imagePreview) imagePreview.src = 'images/placeholder.svg';
      window.location.href = 'myreports.html';
      return;
    }

    // server returned an error — try to parse message
    const err = await res.json().catch(() => null);
    showFormMessage(err && err.message ? `Server error: ${err.message}` : 'Server error submitting report.', true);
  } catch (networkErr) {
    // Network / backend not available — fallback to local storage
    console.warn('API request failed, falling back to localStorage:', networkErr);
    reports.unshift(report);
    saveReports(reports);
    reportForm.reset();
    if (imagePreview) imagePreview.src = 'images/placeholder.svg';
    showFormMessage('Report submitted locally (offline).');
    window.location.href = 'myreports.html';
  }
}

if (reportForm) {
  reportForm.addEventListener('submit', handleReportSubmit);
  document.addEventListener('DOMContentLoaded', loadEditReport);
}
