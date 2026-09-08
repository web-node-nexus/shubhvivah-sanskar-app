import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../config/api';

const TOKEN_KEY = '@subhvivah_api_token';

export type ApiError = {
  message: string;
  errors?: Record<string, string[]>;
  status: number;
};

async function getToken(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export async function setApiToken(token: string | null): Promise<void> {
  if (!token) {
    await AsyncStorage.removeItem(TOKEN_KEY);
    return;
  }
  await AsyncStorage.setItem(TOKEN_KEY, token);
}

export async function getApiToken(): Promise<string | null> {
  return getToken();
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  auth?: boolean;
};

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { method = 'GET', body, auth = true } = options;
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  };

  if (auth) {
    const token = await getToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const text = await response.text();
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    // Server sometimes returns HTML error pages (Laravel debug / hosting).
    const looksHtml = /<html|<body|Illuminate\\|SQLSTATE/i.test(text);
    data = {
      message: looksHtml
        ? 'Server error. Please try again in a moment.'
        : text || 'Invalid server response',
    };
  }

  if (!response.ok) {
    const firstFieldError =
      data?.errors &&
      Object.values(data.errors as Record<string, string[]>)
        .flat()
        .find(Boolean);

    const error: ApiError = {
      message:
        firstFieldError ||
        data?.message ||
        (response.status === 401
          ? 'Unauthorized. Please login again.'
          : `Request failed (${response.status})`),
      errors: data?.errors,
      status: response.status,
    };
    throw error;
  }

  return data as T;
}
