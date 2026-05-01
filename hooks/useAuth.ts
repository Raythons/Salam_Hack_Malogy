"use client";

import { useState, useEffect, useCallback } from "react";
import { getUser, saveUser, clearUser, type StoredUser } from "@/lib/auth";

export interface UseAuthReturn {
  user: StoredUser | null;
  userId: string | null;
  isLoading: boolean;
  isLoggedIn: boolean;
  logout: () => void;
  setUser: (u: StoredUser) => void;
}

export function useAuth(): UseAuthReturn {
  const [user, setUserState] = useState<StoredUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setUserState(getUser());
    setIsLoading(false);
  }, []);

  const setUser = useCallback((u: StoredUser) => {
    saveUser(u);
    setUserState(u);
  }, []);

  const logout = useCallback(() => {
    clearUser();
    setUserState(null);
    window.location.href = "/login";
  }, []);

  return {
    user,
    userId: user?.userId ?? null,
    isLoading,
    isLoggedIn: !!user,
    logout,
    setUser,
  };
}
