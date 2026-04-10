import { create } from 'zustand';
import { adminApi, DashboardStats, User } from '../api/adminApi';
import { toast } from 'sonner';

interface AdminStore {
  // Dashboard
  stats: DashboardStats | null;
  loadingStats: boolean;
  fetchDashboardStats: () => Promise<void>;

  // Users
  users: User[];
  loadingUsers: boolean;
  fetchUsers: (search?: string) => Promise<void>;
  toggleBlockUser: (id: string) => Promise<void>;
  deleteUser: (id: string) => Promise<void>;
}

export const useAdminStore = create<AdminStore>((set, get) => ({
  // Dashboard
  stats: null,
  loadingStats: false,
  fetchDashboardStats: async () => {
    set({ loadingStats: true });
    try {
      const stats = await adminApi.getDashboardStats();
      set({ stats });
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch dashboard stats');
    } finally {
      set({ loadingStats: false });
    }
  },

  // Users
  users: [],
  loadingUsers: false,
  fetchUsers: async (search?: string) => {
    set({ loadingUsers: true });
    try {
      const users = await adminApi.getAllUsers(search);
      set({ users });
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch users');
    } finally {
      set({ loadingUsers: false });
    }
  },

  toggleBlockUser: async (id: string) => {
    try {
      const response = await adminApi.toggleBlockUser(id);
      toast.success(response.message);
      get().fetchUsers();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update user status');
    }
  },

  deleteUser: async (id: string) => {
    try {
      const response = await adminApi.deleteUser(id);
      toast.success(response.message);
      get().fetchUsers();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete user');
    }
  },
}));
