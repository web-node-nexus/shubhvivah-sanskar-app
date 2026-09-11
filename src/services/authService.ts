import { API_ENDPOINTS } from '../config/api';
import { apiRequest, setApiToken } from './apiClient';
import { webLogin, webLogout, webRegister } from './webAuthService';

export type ApiUser = {
  id: number | string;
  name: string;
  email: string;
  phone?: string | null;
  profile_completion?: number;
  kyc_status?: string;
  kyc_approved?: boolean;
  city?: string | null;
  profession?: string | null;
  gender?: string | null;
  age?: number | null;
  profile_photo_url?: string | null;
  profile_photo?: string | null;
};

export type LoginResponse = {
  message: string;
  token: string;
  token_type: string;
  user: ApiUser;
  next: 'profile' | 'kyc' | 'dashboard';
};

export type RegisterResponse = {
  message: string;
  user: ApiUser;
};

export type MeResponse = {
  user: ApiUser;
  next: 'profile' | 'kyc' | 'dashboard';
};

function webSessionToken(email: string): string {
  return `web_session_${email.toLowerCase()}_${Date.now().toString(36)}`;
}

export async function apiLogin(email: string, password: string): Promise<LoginResponse> {
  const data = await apiRequest<LoginResponse>(API_ENDPOINTS.login, {
    method: 'POST',
    auth: false,
    body: { email, password },
  });

  if (!data?.token) {
    throw {
      message: data?.message || 'Login failed. Please try again.',
      status: 500,
    };
  }

  await setApiToken(data.token);
  return data;
}

export async function apiRegister(payload: {
  name: string;
  email: string;
  phone: string;
  password: string;
  password_confirmation: string;
}): Promise<RegisterResponse> {
  return apiRequest<RegisterResponse>(API_ENDPOINTS.register, {
    method: 'POST',
    auth: false,
    body: payload,
  });
}

/**
 * Login for the mobile app.
 * Prefers /api/login token auth; if that fails, uses website /login
 * so users can still sign in.
 */
export async function loginWithFallback(
  email: string,
  password: string,
): Promise<LoginResponse> {
  try {
    return await apiLogin(email, password);
  } catch {
    const web = await webLogin(email, password);
    const token = webSessionToken(email);
    await setApiToken(token);

    return {
      message: 'Login successful',
      token,
      token_type: 'Bearer',
      user: {
        id: email,
        name: web.name,
        email: web.email,
        profile_completion: 0,
        kyc_status: 'not_submitted',
        kyc_approved: false,
      },
      next: web.next,
    };
  }
}

/**
 * Register for the mobile app.
 * Prefers /api/register; falls back to website /register.
 */
export async function registerWithFallback(payload: {
  name: string;
  email: string;
  phone: string;
  password: string;
  password_confirmation: string;
}): Promise<RegisterResponse> {
  try {
    return await apiRegister(payload);
  } catch (apiErr: any) {
    // Validation errors (email taken, etc.) should surface as-is when API
    // returned a proper JSON 422. Only fall back on hard server failures.
    const status = Number(apiErr?.status || 0);
    const msg = String(apiErr?.message || '');
    const shouldFallback =
      status >= 500 ||
      status === 0 ||
      /server error|html|sqlstate|sabpaisa|network/i.test(msg);

    if (!shouldFallback) {
      throw apiErr;
    }

    try {
      await webRegister(payload);
    } catch (webErr: any) {
      // If API created the user then crashed, website may say "already taken".
      const m = String(webErr?.message || '');
      if (!/already been taken|already been registered/i.test(m)) {
        throw webErr;
      }
    }

    return {
      message: 'Account created successfully. Please sign in to continue.',
      user: {
        id: payload.email,
        name: payload.name,
        email: payload.email,
        phone: payload.phone,
        profile_completion: 0,
        kyc_status: 'not_submitted',
        kyc_approved: false,
      },
    };
  }
}

export async function apiMe(): Promise<MeResponse> {
  return apiRequest<MeResponse>(API_ENDPOINTS.me, {
    method: 'GET',
    auth: true,
  });
}

export async function apiLogout(): Promise<void> {
  try {
    const token = await (await import('./apiClient')).getApiToken();
    if (token && !token.startsWith('web_session_')) {
      await apiRequest<{ message: string }>(API_ENDPOINTS.logout, {
        method: 'POST',
        auth: true,
      });
    } else {
      await webLogout();
    }
  } finally {
    await setApiToken(null);
  }
}
