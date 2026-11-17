import { apiClient, TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from './client';
import type { User, AuthTokens, PaginatedResponse } from '../types';

function normalizeUser(raw: any): User {
  if (!raw) return raw;
  return {
    id: raw.id,
    email: raw.email,
    fullName: raw.fullName || raw.full_name || raw.email?.split('@')[0] || 'User',
    phone: raw.phone || null,
    role: raw.role,
    active: raw.active !== false,
    createdAt: raw.createdAt || raw.created_at,
  };
}

export const authApi = {
  async register(data: {
    email: string;
    password: string;
    fullName: string;
    phone?: string;
  }): Promise<User> {
    const res = await apiClient.post('/auth/register', data);
    return normalizeUser(res.data);
  },

  async login(credentials: {
    email: string;
    password: string;
  }): Promise<AuthTokens> {
    const res = await apiClient.post<AuthTokens>('/auth/login', credentials);
    const user = normalizeUser(res.data.user);
    if (res.data?.accessToken) {
      localStorage.setItem(TOKEN_STORAGE_KEY, res.data.accessToken);
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    }
    return {
      ...res.data,
      user,
    };
  },

  async refresh(): Promise<AuthTokens> {
    const res = await apiClient.post<AuthTokens>('/auth/refresh');
    let user = res.data.user ? normalizeUser(res.data.user) : null;
    if (res.data?.accessToken) {
      localStorage.setItem(TOKEN_STORAGE_KEY, res.data.accessToken);
      if (!user) {
        // Fetch current user if refresh response didn't include it
        try {
          user = await authApi.getMe();
        } catch {
          // ignore
        }
      }
      if (user) {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
      }
    }
    return {
      ...res.data,
      user: user as User,
    };
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout');
    } finally {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(USER_STORAGE_KEY);
    }
  },

  async getMe(): Promise<User> {
    const res = await apiClient.get('/users/me');
    const user = normalizeUser(res.data);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    return user;
  },

  async updateMe(data: { fullName?: string; phone?: string }): Promise<User> {
    try {
      const res = await apiClient.patch('/users/me', data);
      const user = normalizeUser(res.data);
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
      return user;
    } catch (err: any) {
      // If backend has not implemented PATCH /users/me yet, update cached user locally
      const cached = localStorage.getItem(USER_STORAGE_KEY);
      if (cached) {
        const u = { ...JSON.parse(cached), ...data };
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(u));
        return u;
      }
      throw err;
    }
  },

  async changePassword(data: {
    currentPassword: string;
    newPassword: string;
  }): Promise<{ ok: boolean }> {
    const res = await apiClient.post<{ ok: boolean }>('/auth/change-password', data);
    return res.data;
  },

  // Manager only
  async getStaffList(page = 1, limit = 20): Promise<PaginatedResponse<User>> {
    const res = await apiClient.get('/users/staff', {
      params: { page, limit },
    });
    const raw = res.data;
    if (Array.isArray(raw)) {
      const users = raw.map(normalizeUser);
      return {
        data: users,
        meta: { page: 1, limit: users.length, total: users.length, totalPages: 1 },
      };
    }
    return {
      ...raw,
      data: (raw.data || []).map(normalizeUser),
    };
  },

  async createStaff(data: {
    email: string;
    password: string;
    fullName: string;
  }): Promise<User> {
    const res = await apiClient.post('/users/staff', data);
    return normalizeUser(res.data);
  },

  async updateAccountStatus(
    userId: string,
    active: boolean
  ): Promise<User> {
    const res = await apiClient.patch(`/users/${userId}/status`, { active });
    return normalizeUser(res.data);
  },
};
