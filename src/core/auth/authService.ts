import type { LoginCredentials, User } from './types';

const AUTH_STORAGE_KEY = 'lifescienceui.auth';

const DUMMY_USER: User = {
  username: 'admin',
  displayName: 'Administrator',
  roles: ['admin'],
};

export async function login(credentials: LoginCredentials): Promise<User> {
  await delay(400);

  if (credentials.username === 'admin' && credentials.password === 'admin') {
    sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(DUMMY_USER));
    return DUMMY_USER;
  }

  throw new Error('Invalid username or password');
}

export function logout(): void {
  sessionStorage.removeItem(AUTH_STORAGE_KEY);
}

export function getStoredUser(): User | null {
  const raw = sessionStorage.getItem(AUTH_STORAGE_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as User;
  } catch {
    sessionStorage.removeItem(AUTH_STORAGE_KEY);
    return null;
  }
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
