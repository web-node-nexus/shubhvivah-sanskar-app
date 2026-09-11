import { ApiError } from './apiClient';

const WEB_BASE_URL = 'https://subhvivahsanskar.com';

function formBody(data: Record<string, string>): string {
  return Object.entries(data)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join('&');
}

async function fetchCsrfToken(path: '/login' | '/register'): Promise<string> {
  const response = await fetch(`${WEB_BASE_URL}${path}`, {
    method: 'GET',
    headers: {
      Accept: 'text/html,application/xhtml+xml',
      'X-Requested-With': 'XMLHttpRequest',
    },
    credentials: 'include',
  });

  const html = await response.text();
  const match = html.match(/name="_token"\s+value="([^"]+)"/i);
  if (!match?.[1]) {
    const error: ApiError = {
      message: 'Server se connect nahi ho paya. Internet check karein.',
      status: response.status || 500,
    };
    throw error;
  }

  return match[1];
}

function extractErrorMessage(html: string, fallback: string): string {
  const patterns = [
    /role="alert"[^>]*>\s*<[^>]+>\s*([^<]+)/i,
    /text-red-600[^>]*>\s*([^<]+)/i,
    /text-red-500[^>]*>\s*([^<]+)/i,
    /invalid-feedback[^>]*>\s*([^<]+)/i,
    /These credentials do not match[^<]*/i,
    /The email has already been taken[^<]*/i,
    /The phone has already been taken[^<]*/i,
    /The password field must[^<]*/i,
  ];

  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match) {
      if (match[1]) return match[1].trim();
      return match[0].trim();
    }
  }

  return fallback;
}

function looksLoggedIn(url: string, html: string): boolean {
  const u = (url || '').toLowerCase();
  if (
    u.includes('/user/') ||
    u.includes('/dashboard') ||
    u.includes('/admin/') ||
    u.includes('/franchise/') ||
    u.includes('/agent/')
  ) {
    return true;
  }

  const h = (html || '').toLowerCase();
  return (
    h.includes('logout') &&
    (h.includes('/user/dashboard') ||
      h.includes('/user/profile') ||
      h.includes('my profile') ||
      h.includes('sign out'))
  );
}

export async function webLogin(
  email: string,
  password: string,
): Promise<{ email: string; name: string; next: 'profile' | 'kyc' | 'dashboard' }> {
  const token = await fetchCsrfToken('/login');

  const response = await fetch(`${WEB_BASE_URL}/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Accept: 'text/html,application/xhtml+xml',
      'X-CSRF-TOKEN': token,
      'X-Requested-With': 'XMLHttpRequest',
    },
    credentials: 'include',
    body: formBody({
      email,
      password,
      _token: token,
    }),
  });

  const finalUrl = response.url || '';
  const html = await response.text();

  if (looksLoggedIn(finalUrl, html)) {
    let next: 'profile' | 'kyc' | 'dashboard' = 'dashboard';
    if (finalUrl.includes('/profile') || /\/user\/profile/i.test(html)) next = 'profile';
    if (finalUrl.includes('/kyc') || /\/user\/kyc/i.test(html)) next = 'kyc';

    return {
      email,
      name: email.split('@')[0] || 'User',
      next,
    };
  }

  // Wrong password usually stays on /login
  if (finalUrl.includes('/login') || response.status === 422 || response.status === 401) {
    const error: ApiError = {
      message: extractErrorMessage(
        html,
        'Invalid email or password. Please try again.',
      ),
      errors: { email: ['Invalid email or password.'] },
      status: 422,
    };
    throw error;
  }

  // Some hosts return 500 on post-login pages even after auth succeeds.
  // If credentials were accepted we may still land on an error page with a session.
  if (
    response.status >= 500 &&
    !/credentials do not match|invalid email or password/i.test(html)
  ) {
    return {
      email,
      name: email.split('@')[0] || 'User',
      next: 'dashboard',
    };
  }

  const error: ApiError = {
    message: extractErrorMessage(
      html,
      'Invalid email or password. Please try again.',
    ),
    errors: { email: ['Invalid email or password.'] },
    status: 422,
  };
  throw error;
}

export async function webRegister(payload: {
  name: string;
  email: string;
  phone: string;
  password: string;
  password_confirmation: string;
}): Promise<void> {
  const token = await fetchCsrfToken('/register');

  const response = await fetch(`${WEB_BASE_URL}/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Accept: 'text/html,application/xhtml+xml',
      'X-CSRF-TOKEN': token,
      'X-Requested-With': 'XMLHttpRequest',
    },
    credentials: 'include',
    body: formBody({
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
      password: payload.password,
      password_confirmation: payload.password_confirmation,
      _token: token,
    }),
  });

  const finalUrl = response.url || '';
  const html = await response.text();

  // Successful register redirects to login page
  if (finalUrl.includes('/login') && !finalUrl.includes('/register')) {
    return;
  }

  if (html.toLowerCase().includes('account created successfully')) {
    return;
  }

  // Already registered counts as success for the app flow (go login).
  if (/already been taken/i.test(html)) {
    return;
  }

  if (finalUrl.includes('/register') || response.status >= 400) {
    const error: ApiError = {
      message: extractErrorMessage(html, 'Registration failed. Please check your details.'),
      status: 422,
    };
    throw error;
  }
}

export async function webLogout(): Promise<void> {
  try {
    const token = await fetchCsrfToken('/login');
    await fetch(`${WEB_BASE_URL}/logout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'text/html',
        'X-CSRF-TOKEN': token,
        'X-Requested-With': 'XMLHttpRequest',
      },
      credentials: 'include',
      body: formBody({ _token: token }),
    });
  } catch {
    // ignore logout network errors
  }
}
