import { setApiToken } from './apiClient';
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

const WEB_SESSION_TOKEN = 'web-session';

export async function apiLogin(email: string, password: string): Promise<LoginResponse> {
  const result = await webLogin(email, password);
  await setApiToken(WEB_SESSION_TOKEN);

  return {
    message: 'Login successful',
    token: WEB_SESSION_TOKEN,
    token_type: 'Bearer',
    user: {
      id: result.email,
      name: result.name,
      email: result.email,
      profile_completion: result.next === 'profile' ? 40 : 80,
      kyc_status: result.next === 'kyc' ? 'pending' : 'approved',
      kyc_approved: result.next === 'dashboard',
    },
    next: result.next,
  };
}

export async function apiRegister(payload: {
  name: string;
  email: string;
  phone: string;
  password: string;
  password_confirmation: string;
}): Promise<RegisterResponse> {
  await webRegister(payload);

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

export async function apiMe(): Promise<MeResponse> {
  // Live mobile API routes are not deployed yet; keep local session valid.
  return {
    user: {
      id: 'session',
      name: 'User',
      email: '',
      profile_completion: 40,
      kyc_status: 'pending',
      kyc_approved: false,
    },
    next: 'dashboard',
  };
}

export async function apiLogout(): Promise<void> {
  try {
    await webLogout();
  } finally {
    await setApiToken(null);
  }
}
