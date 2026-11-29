import { apiClient } from './client';
import type { Restaurant, Area, Slot, Availability } from '../types';
import { formatCatalogLabel } from '../utils/format.ts';

export const publicApi = {
  async getRestaurant(): Promise<Restaurant> {
    const { data } = await apiClient.get<Restaurant>('/restaurants/current');
    return { ...data, name: formatCatalogLabel(data.name), address: formatCatalogLabel(data.address) };
  },

  async getAreas(): Promise<Area[]> {
    const { data } = await apiClient.get<Area[]>('/restaurants/current/areas');
    return data.map(area => ({ ...area, name: formatCatalogLabel(area.name) }));
  },

  async getSlots(date: string): Promise<Slot[]> {
    return (await apiClient.get<Slot[]>('/slots', { params: { date } })).data;
  },

  async checkAvailability(date: string, slotCode: string, partySize: number): Promise<Availability> {
    const { data } = await apiClient.get<Availability>('/availability', { params: { date, slotCode, partySize } });
    return { ...data, tables: data.tables?.map(table => ({ ...table, name: table.name ? formatCatalogLabel(table.name) : table.name })) };
  },
};
