import { API_ENDPOINTS } from '../config/api';
import { apiRequest, setApiToken } from './apiClient';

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

export async function apiMe(): Promise<MeResponse> {
  return apiRequest<MeResponse>(API_ENDPOINTS.me, {
    method: 'GET',
    auth: true,
  });
}

export async function apiLogout(): Promise<void> {
  try {
    await apiRequest<{ message: string }>(API_ENDPOINTS.logout, {
      method: 'POST',
      auth: true,
    });
  } finally {
    await setApiToken(null);
  }
}
