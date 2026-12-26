"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { usePathname } from "next/navigation";
import { bridgeRequest } from "@/lib/extension-bridge";
import { authApi, meansSignedOut } from "./api";
import { areaFor, refreshKey, tokenKey, userKey, type SessionArea } from "./session-keys";

/** Keep both tokens: the access token lasts an hour and lib/api.ts renews it with the refresh token. */
function storeTokens(area: SessionArea, data: { access_token: string; refresh_token?: string | null }) {
  localStorage.setItem(tokenKey(area), data.access_token);
  if (data.refresh_token) localStorage.setItem(refreshKey(area), data.refresh_token);
  else localStorage.removeItem(refreshKey(area));
}

export interface User {
  id: string;
  email: string;
  full_name: string;
  is_active: boolean;
  is_verified?: boolean;
  onboarding_completed?: boolean;
  is_superuser: boolean;
  last_login_at: string | null;
  created_at: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  verifyLoginOtp: (email: string, otp: string) => Promise<User>;
  loginWithGoogle: (idToken: string, referralCode?: string) => Promise<User>;
  register: (email: string, password: string, full_name: string, referral_code?: string) => Promise<void>;
  verifyRegisterOtp: (email: string, otp: string, userData: { password: string; full_name: string; referral_code?: string }) => Promise<User>;
  logout: () => void;
  refreshUser: () => Promise<User | null>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  // Admin pages and the user app each have their own session; reload it whenever the area changes.
  const area = areaFor(usePathname() || "/");

  const logout = useCallback(async () => {
    // Here and not only in ExtensionProvider: the page usually changes to the login page before that one can react.
    if (area === "user") void bridgeRequest("disconnect");
    try {
      await authApi.logout();
    } catch {}
    localStorage.removeItem(tokenKey(area));
    localStorage.removeItem(refreshKey(area));
    localStorage.removeItem(userKey(area));
    setToken(null);
    setUser(null);
  }, [area]);

  const refreshUser = useCallback(async (): Promise<User | null> => {
    try {
      const res = await authApi.me();
      setUser(res.data);
      return res.data;
    } catch (err) {
      if (meansSignedOut(err)) logout();
      return null;
    }
  }, [logout]);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => {
    const storedToken = localStorage.getItem(tokenKey(area));
    const storedUser = localStorage.getItem(userKey(area));
    setIsLoading(true);
    setUser(null);
    setToken(null);
    if (storedToken) {
      setToken(storedToken);
      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
        } catch {}
      }
      refreshUser().finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, [refreshUser, area]);

  const login = async (email: string, password: string) => {
    await authApi.loginInitiate({ email, password });
  };

  const verifyLoginOtp = async (email: string, otp: string): Promise<User> => {
    const res = await authApi.loginVerify({ email, otp, purpose: "login", area: area === "admin" ? "admin" : "user" });
    const { access_token } = res.data;
    storeTokens(area, res.data);
    setToken(access_token);
    const userRes = await authApi.me();
    setUser(userRes.data);
    localStorage.setItem(userKey(area), JSON.stringify(userRes.data));
    return userRes.data;
  };

  const loginWithGoogle = async (idToken: string, referralCode?: string): Promise<User> => {
    const res = await authApi.googleLogin(idToken, referralCode);
    const { access_token } = res.data;
    storeTokens(area, res.data);
    setToken(access_token);
    const userRes = await authApi.me();
    setUser(userRes.data);
    localStorage.setItem(userKey(area), JSON.stringify(userRes.data));
    return userRes.data;
  };

  const register = async (email: string, password: string, full_name: string, referral_code?: string) => {
    await authApi.registerInitiate({ email, password, full_name, referral_code });
  };

  const verifyRegisterOtp = async (
    email: string,
    otp: string,
    userData: { password: string; full_name: string; referral_code?: string }
  ): Promise<User> => {
    const res = await authApi.registerVerify(
      { email, otp, purpose: "register", referral_code: userData.referral_code },
      userData
    );
    const { access_token } = res.data;
    storeTokens(area, res.data);
    setToken(access_token);
    const userRes = await authApi.me();
    setUser(userRes.data);
    localStorage.setItem(userKey(area), JSON.stringify(userRes.data));
    return userRes.data;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isAuthenticated: !!user,
        login,
        verifyLoginOtp,
        loginWithGoogle,
        register,
        verifyRegisterOtp,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
