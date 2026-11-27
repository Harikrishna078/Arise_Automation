import { create } from 'zustand';

import { persist } from 'zustand/middleware';

import type { UserRole } from '@/types';



interface AuthState {

  role: UserRole;

  setRole: (role: UserRole) => void;

  canEdit: () => boolean;

  canViewAnalytics: () => boolean;

}



export const useAuthStore = create<AuthState>()(

  persist(

    (set, get) => ({

      role: 'admin',

      setRole: (role) => set({ role }),

      canEdit: () => get().role === 'admin' || get().role === 'tester',

      canViewAnalytics: () => get().role !== 'viewer',

    }),

    { name: 'acc-auth' },

  ),

);



/** Paths hidden from sidebar nav per role */

export const ROLE_NAV_RESTRICTIONS: Record<UserRole, string[]> = {

  admin: [],

  tester: [],

  viewer: ['/settings', '/analytics'],

};



/** Paths blocked from direct URL access per role */

export const ROLE_BLOCKED_PATHS: Record<UserRole, string[]> = {

  admin: [],

  tester: [],

  viewer: ['/settings', '/analytics'],

};



export function canAccessPath(pathname: string, role: UserRole): boolean {

  const blocked = ROLE_BLOCKED_PATHS[role];

  return !blocked.some((p) => pathname === p || pathname.startsWith(`${p}/`));

}


