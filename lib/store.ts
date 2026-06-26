import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AdminUser { id: string; name: string; email: string; role: string; }

interface AdminStore {
  user: AdminUser | null;
  token: string | null;
  setAuth: (user: AdminUser, token: string) => void;
  logout: () => void;
}

export const useAdminStore = create<AdminStore>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      setAuth: (user, token) => {
        if (typeof window !== 'undefined') localStorage.setItem('rew_admin_token', token);
        set({ user, token });
      },
      logout: () => {
        if (typeof window !== 'undefined') localStorage.removeItem('rew_admin_token');
        set({ user: null, token: null });
      },
    }),
    { name: 'rew_admin' }
  )
);
