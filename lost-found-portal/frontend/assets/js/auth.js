const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const forgotForm = document.getElementById('forgot-form');
const authMessage = document.getElementById('auth-message');

function showAuthMessage(message, isError = false) {
  if (authMessage) {
    authMessage.textContent = message;
    authMessage.style.color = isError ? '#dc2626' : '#0f766e';
  }
}

function handleLogin(event) {
  event.preventDefault();
  const formData = new FormData(loginForm);
  const email = normalizeEmail(formData.get('email'));
  const password = formData.get('password').toString();
  const users = getUsers();
  const user = users.find((entry) => normalizeEmail(entry.email) === email && entry.password === password);
  const isAdminLoginPage = window.location.pathname.endsWith('admin-login.html');

  if (!user) {
    showAuthMessage('Invalid email or password.', true);
    return;
  }

  if (isAdminLoginPage && user.role !== 'admin') {
    showAuthMessage('Admin access required for this page.', true);
    return;
  }

  setCurrentUser({ ...user, email: normalizeEmail(user.email) });
  showAuthMessage('Login successful. Redirecting...');
  window.location.href = isAdminLoginPage ? 'admin.html' : 'index.html';
}

function handleRegister(event) {
  event.preventDefault();
  const formData = new FormData(registerForm);
  const name = formData.get('name').toString().trim();
  const email = normalizeEmail(formData.get('email'));
  const password = formData.get('password').toString();
  const users = getUsers();

  if (users.some((entry) => normalizeEmail(entry.email) === email)) {
    showAuthMessage('An account with that email already exists.', true);
    return;
  }

  const newUser = {
    id: crypto.randomUUID(),
    name,
    email,
    password,
    role: 'user',
  };

  users.push(newUser);
  saveUsers(users);
  setCurrentUser({ ...newUser, email: normalizeEmail(newUser.email) });
  showAuthMessage('Account created. Redirecting...');
  window.location.href = 'index.html';
}

function handleForgotPassword(event) {
  event.preventDefault();
  const formData = new FormData(forgotForm);
  const email = normalizeEmail(formData.get('email'));
  const password = formData.get('password').toString();
  const users = getUsers();
  const user = users.find((entry) => normalizeEmail(entry.email) === email);

  if (!user) {
    showAuthMessage('No account exists for that email.', true);
    return;
  }

  user.password = password;
  saveUsers(users);
  showAuthMessage('Password updated successfully. You can now log in.');
}

if (window.location.pathname.endsWith('admin-login.html')) {
  const currentUser = getCurrentUser();
  if (currentUser && currentUser.role === 'admin') {
    window.location.href = 'admin.html';
  }
}

if (loginForm) {
  loginForm.addEventListener('submit', handleLogin);
}

if (registerForm) {
  registerForm.addEventListener('submit', handleRegister);
}

if (forgotForm) {
  forgotForm.addEventListener('submit', handleForgotPassword);
}
