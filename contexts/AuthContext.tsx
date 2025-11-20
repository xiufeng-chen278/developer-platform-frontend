"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";

import { AuthContextType, AuthResponse, User } from "@/lib/types/auth";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // 初始化时从 localStorage 读取认证信息
  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    if (storedToken && storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        setToken(storedToken);
        setUser(userData);
      } catch (error) {
        console.error("Failed to parse stored user data:", error);
        localStorage.removeItem("token");
        localStorage.removeItem("user");
      }
    }

    setLoading(false);
  }, []);

  const login = (authData: AuthResponse) => {
    const { token: tokenData, user: userData } = authData;

    // 保存 token 和用户信息到 localStorage
    localStorage.setItem("token", tokenData.access_token);
    localStorage.setItem("user", JSON.stringify(userData));

    // 更新状态
    setToken(tokenData.access_token);
    setUser(userData);

    // 跳转到 dashboard
    router.push("/dashboard");
  };

  const logout = () => {
    // 清除 localStorage
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    // 清除状态
    setToken(null);
    setUser(null);

    // 跳转到登录页
    router.push("/login");
  };

  const isAuthenticated = !!token && !!user;

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        logout,
        isAuthenticated,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}
