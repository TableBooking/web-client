import { apiClient } from './client';
import axios from 'axios';

export interface ServiceStatus {
  id: string;
  name: string;
  endpoint: string;
  database: string;
  status: 'UP' | 'DOWN' | 'CHECKING';
  latencyMs?: number;
  info?: any;
}

export const devApi = {
  async getHealth(): Promise<{ gateway: string; ok: boolean; mode?: string }> {
    const res = await apiClient.get('/health');
    return res.data;
  },

  async checkService(endpoint: string): Promise<{ ok: boolean; latencyMs: number; data?: any }> {
    const start = performance.now();
    try {
      const res = await apiClient.get(endpoint);
      const latencyMs = Math.round(performance.now() - start);
      return { ok: true, latencyMs, data: res.data };
    } catch {
      const latencyMs = Math.round(performance.now() - start);
      return { ok: false, latencyMs };
    }
  },

  async resetMock(): Promise<{ ok: boolean }> {
    const res = await axios.post('/__mock/reset');
    return res.data;
  },

  async getMockState(): Promise<{
    users: number;
    bookings: number;
    notifications: number;
    mode: string;
  }> {
    const res = await axios.get('/__mock/state');
    return res.data;
  },
};


