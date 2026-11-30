import { create } from "zustand";
import { persist } from "zustand/middleware";
import { User } from "firebase/auth";

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  setUser: (user: User | null) => void;
  clearUser: () => void;
  getUserData: () => {
    uid: string | undefined;
    email: string | null | undefined;
    displayName: string | null | undefined;
    photoURL: string | null | undefined;
    emailVerified: boolean | undefined;
  } | null;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      setUser: (user) => {
        set({ user, isAuthenticated: !!user });
      },
      clearUser: () => {
        set({ user: null, isAuthenticated: false });
      },
      getUserData: () => {
        const user = get().user;
        if (!user) return null;
        return {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          photoURL: user.photoURL,
          emailVerified: user.emailVerified,
        };
      },
    }),
    {
      name: "user-storage",
      // Firebase es la fuente de verdad del user; solo persistimos el flag
      // para evitar deserializar un objeto plano donde se espera un User.
      partialize: (state) => ({ isAuthenticated: state.isAuthenticated }),
      // onAuthStateChanged en AuthProvider repuebla el user real.
      skipHydration: true,
    },
  ),
);
