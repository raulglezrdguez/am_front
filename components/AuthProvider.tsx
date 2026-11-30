"use client";

import { useEffect, useRef, useState } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "@/lib/firebase/config";
import { useAuthStore } from "@/lib/stores/user";

async function syncSessionCookie(user: User) {
  try {
    // Token fresco para que la cookie no quede obsoleta
    const token = await user.getIdToken(/* forceRefresh */ true);
    const res = await fetch("/api/auth/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ token }),
    });
    if (!res.ok) {
      console.error("[auth] session cookie sync failed:", res.status);
    }
  } catch (err) {
    console.error("[auth] session cookie sync error:", err);
  }
}

async function clearSessionCookie() {
  try {
    await fetch("/api/auth/session", {
      method: "DELETE",
      credentials: "include",
    });
  } catch (err) {
    console.error("[auth] session cookie clear error:", err);
  }
}

export default function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const setUser = useAuthStore((s) => s.setUser);
  const clearUser = useAuthStore((s) => s.clearUser);
  const [isInitialized, setIsInitialized] = useState(false);
  const initializedRef = useRef(false);

  useEffect(() => {
    useAuthStore.persist.rehydrate();

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUser(user);
        // No bloqueamos el flujo de UI esperando la cookie
        void syncSessionCookie(user);
      } else {
        clearUser();
        void clearSessionCookie();
      }

      if (!initializedRef.current) {
        initializedRef.current = true;
        setIsInitialized(true);
      }
    });

    return () => unsubscribe();
  }, [setUser, clearUser]);

  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  return <>{children}</>;
}
