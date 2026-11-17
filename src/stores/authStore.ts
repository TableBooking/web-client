import { create } from 'zustand';
import type { User, Role } from '../types';
import { authApi } from '../api/auth';
import { TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from '../api/client';

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  role: Role | null;

  login: (credentials: { email: string; password: string }) => Promise<void>;
  register: (data: {
    email: string;
    password: string;
    fullName: string;
    phone?: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  quickLogin: (role: Role) => Promise<void>;
  updateUser: (user: Partial<User>) => void;
}

const getInitialUser = (): User | null => {
  const cached = localStorage.getItem(USER_STORAGE_KEY);
  if (!cached) return null;
  try {
    return JSON.parse(cached);
  } catch {
    return null;
  }
};

const getInitialToken = (): string | null => {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
};

export const useAuthStore = create<AuthState>((set, get) => {
  const initialUser = getInitialUser();
  const initialToken = getInitialToken();

  // Listen to unauthorized events from axios interceptor
  if (typeof window !== 'undefined') {
    window.addEventListener('auth:unauthorized', () => {
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        role: null,
        isLoading: false,
      });
    });
  }

  return {
    user: initialUser,
    token: initialToken,
    isLoading: false,
    isAuthenticated: !!initialToken && !!initialUser,
    role: initialUser?.role || null,

    login: async (credentials) => {
      set({ isLoading: true });
      try {
        const data = await authApi.login(credentials);
        set({
          user: data.user,
          token: data.accessToken,
          isAuthenticated: true,
          role: data.user.role,
          isLoading: false,
        });
      } catch (err) {
        set({ isLoading: false });
        throw err;
      }
    },

    register: async (data) => {
      set({ isLoading: true });
      try {
        await authApi.register(data);
        // After register, auto-login
        const loginRes = await authApi.login({
          email: data.email,
          password: data.password,
        });
        set({
          user: loginRes.user,
          token: loginRes.accessToken,
          isAuthenticated: true,
          role: loginRes.user.role,
          isLoading: false,
        });
      } catch (err) {
        set({ isLoading: false });
        throw err;
      }
    },

    logout: async () => {
      set({ isLoading: true });
      try {
        await authApi.logout();
      } catch {
        // Ignore logout errors
      } finally {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          role: null,
          isLoading: false,
        });
      }
    },

    checkAuth: async () => {
      const token = localStorage.getItem(TOKEN_STORAGE_KEY);
      if (!token) {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          role: null,
          isLoading: false,
        });
        return;
      }

      set({ isLoading: true });
      try {
        const user = await authApi.getMe();
        set({
          user,
          token,
          isAuthenticated: true,
          role: user.role,
          isLoading: false,
        });
      } catch {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          role: null,
          isLoading: false,
        });
      }
    },

    quickLogin: async (role: Role) => {
      set({ isLoading: true });
      try {
        if (role === 'CUSTOMER') {
          try {
            await get().login({ email: 'guest@example.test', password: 'Demo123!' });
          } catch {
            // Auto-register on fresh DB
            await get().register({
              email: 'guest@example.test',
              password: 'Demo123!',
              fullName: 'Nguyễn Khách',
            });
          }
        } else if (role === 'MANAGER') {
          try {
            await get().login({ email: 'manager@example.test', password: 'Demo123!' });
          } catch {
            // Try bootstrap manager password
            await get().login({ email: 'manager@example.test', password: 'DemoManager123!' });
          }
        } else if (role === 'STAFF') {
          await get().login({ email: 'staff@example.test', password: 'Demo123!' });
        }
      } finally {
        set({ isLoading: false });
      }
    },

    updateUser: (updated) => {
      const current = get().user;
      if (!current) return;
      const newUser = { ...current, ...updated };
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(newUser));
      set({ user: newUser, role: newUser.role });
    },
  };
});
