export const API_BASE_URL = 'https://subhvivahsanskar.com';

// Auth uses live website routes (/login, /register) via webAuthService.
// Keep these for future dedicated /api endpoints after Hostinger deploy.
export const API_ENDPOINTS = {
  health: '/up',
  login: '/login',
  register: '/register',
  logout: '/logout',
  me: '/user/dashboard',
  matches: '/user/matches',
} as const;
