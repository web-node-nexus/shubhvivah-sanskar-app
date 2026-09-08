// Local Expo Go testing: temporarily use http://YOUR_PC_IP:8000
export const API_BASE_URL = 'https://subhvivahsanskar.com';

export const API_ENDPOINTS = {
  health: '/api/health',
  login: '/api/login',
  register: '/api/register',
  logout: '/api/logout',
  me: '/api/user',
  matches: '/api/matches',
} as const;
