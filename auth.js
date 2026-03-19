const html = document.documentElement;

function showAlert(message, kind = 'error') {
  const el = document.getElementById('alert');
  if (!el) return;
  el.classList.remove('hidden');

  const base = 'mt-6 rounded-2xl border px-4 py-3 text-sm font-semibold';
  const ok = 'border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200';
  const bad = 'border-rose-500/30 bg-rose-500/10 text-rose-800 dark:text-rose-200';

  el.className = `${base} ${kind === 'success' ? ok : bad}`;
  el.textContent = message;
}

function hideAlert() {
  const el = document.getElementById('alert');
  if (!el) return;
  el.classList.add('hidden');
  el.textContent = '';
}

function getUsers() {
  try {
    const raw = localStorage.getItem('aqiUsers');
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function setUsers(users) {
  localStorage.setItem('aqiUsers', JSON.stringify(users));
}

function setSession(email) {
  localStorage.setItem('aqiAuthUser', email);
}

function isSignedIn() {
  return Boolean(localStorage.getItem('aqiAuthUser'));
}

function setTab(tab) {
  const tabSignIn = document.getElementById('tabSignIn');
  const tabSignUp = document.getElementById('tabSignUp');
  const signInForm = document.getElementById('signInForm');
  const signUpForm = document.getElementById('signUpForm');

  if (!tabSignIn || !tabSignUp || !signInForm || !signUpForm) return;
  hideAlert();

  const activeClasses = 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm';
  const inactiveClasses = 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white';

  if (tab === 'signup') {
    tabSignUp.className = `px-4 py-2 rounded-xl font-extrabold text-sm ${activeClasses}`;
    tabSignIn.className = `px-4 py-2 rounded-xl font-extrabold text-sm ${inactiveClasses}`;
    signInForm.classList.add('hidden');
    signUpForm.classList.remove('hidden');
  } else {
    tabSignIn.className = `px-4 py-2 rounded-xl font-extrabold text-sm ${activeClasses}`;
    tabSignUp.className = `px-4 py-2 rounded-xl font-extrabold text-sm ${inactiveClasses}`;
    signUpForm.classList.add('hidden');
    signInForm.classList.remove('hidden');
  }
}

function togglePassword(inputId, iconBtnId) {
  const input = document.getElementById(inputId);
  const btn = document.getElementById(iconBtnId);
  if (!input || !btn) return;

  const isPw = input.type === 'password';
  input.type = isPw ? 'text' : 'password';
  const icon = btn.querySelector('i');
  if (icon) icon.className = isPw ? 'fas fa-eye-slash' : 'fas fa-eye';
}

// Theme init (shared with main app)
if (localStorage.getItem('darkMode') === 'true') {
  html.classList.add('dark');
}

const authThemeToggle = document.getElementById('authThemeToggle');
if (authThemeToggle) {
  authThemeToggle.addEventListener('click', () => {
    html.classList.toggle('dark');
    localStorage.setItem('darkMode', html.classList.contains('dark'));
  });
}

// If already signed in, go to app
if (isSignedIn()) {
  window.location.href = 'index.html';
}

document.getElementById('tabSignIn')?.addEventListener('click', () => setTab('signin'));
document.getElementById('tabSignUp')?.addEventListener('click', () => setTab('signup'));
document.getElementById('ctaToSignUp')?.addEventListener('click', () => setTab('signup'));
document.getElementById('ctaToSignIn')?.addEventListener('click', () => setTab('signin'));

document.getElementById('toggleSignInPw')?.addEventListener('click', () => togglePassword('signInPassword', 'toggleSignInPw'));
document.getElementById('toggleSignUpPw')?.addEventListener('click', () => togglePassword('signUpPassword', 'toggleSignUpPw'));

document.getElementById('signUpForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  hideAlert();

  const name = document.getElementById('signUpName')?.value?.trim();
  const email = document.getElementById('signUpEmail')?.value?.trim().toLowerCase();
  const password = document.getElementById('signUpPassword')?.value ?? '';

  if (!name || !email || password.length < 6) {
    showAlert('Please fill all fields (password min 6 characters).');
    return;
  }

  const users = getUsers();
  if (users.some(u => u.email === email)) {
    showAlert('Account already exists. Please sign in instead.');
    setTab('signin');
    return;
  }

  users.push({ name, email, password });
  setUsers(users);
  setSession(email);
  showAlert('Account created! Redirecting...', 'success');
  setTimeout(() => (window.location.href = 'index.html'), 650);
});

document.getElementById('signInForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  hideAlert();

  const email = document.getElementById('signInEmail')?.value?.trim().toLowerCase();
  const password = document.getElementById('signInPassword')?.value ?? '';

  const users = getUsers();
  const match = users.find(u => u.email === email && u.password === password);
  if (!match) {
    showAlert('Invalid email or password.');
    return;
  }

  setSession(match.email);
  showAlert('Signed in! Redirecting...', 'success');
  setTimeout(() => (window.location.href = 'index.html'), 450);
});

// Default tab
setTab('signin');

