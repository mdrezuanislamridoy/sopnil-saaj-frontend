import { apiClient } from './client';

export interface DashboardStats {
  totalUsers: number;
  totalOrders: number;
  totalProducts: number;
  totalRevenue: number;
  recentOrders: any[];
  monthlyRevenue: Array<{ month: string; revenue: number }>;
  monthlyOrders: Array<{ month: string; orders: number }>;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  accountType: string;
  isEmailVerified: boolean;
  isBlocked: boolean;
  createdAt: string;
  _count: {
    orders: number;
  };
}

export const adminApi = {
  // Dashboard
  getDashboardStats: async () => {
    const { data } = await apiClient.get<{ data: DashboardStats }>('/admin/dashboard/stats');
    return data.data;
  },

  // Users
  getAllUsers: async (search?: string) => {
    const { data } = await apiClient.get<{ data: User[] }>('/users', {
      params: { search },
    });
    return data.data;
  },

  getUserById: async (id: string) => {
    const { data } = await apiClient.get(`/users/${id}`);
    return data.data;
  },

  toggleBlockUser: async (id: string) => {
    const { data } = await apiClient.patch(`/users/${id}/block`);
    return data;
  },

  deleteUser: async (id: string) => {
    const { data } = await apiClient.patch(`/users/${id}/delete`);
    return data;
  },
};
