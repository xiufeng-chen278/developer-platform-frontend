"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useRef } from "react";

import { Loader2 } from "lucide-react";

import { useAuth } from "@/contexts/AuthContext";
import { AuthResponse } from "@/lib/types/auth";

export default function AuthSuccessPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const hasProcessed = useRef(false); // 防止重复处理

  useEffect(() => {
    // 如果已经处理过，直接返回
    if (hasProcessed.current) return;

    const handleSuccess = async () => {
      try {
        // 标记为已处理
        hasProcessed.current = true;

        // 获取 URL 中的 payload 参数
        const payload = searchParams.get("payload");

        if (!payload) {
          throw new Error("缺少 payload 参数");
        }

        // 解码 payload: base64 decode + JSON parse
        const authData: AuthResponse = JSON.parse(atob(payload));

        // 验证数据完整性
        if (!authData.token || !authData.user) {
          throw new Error("认证数据不完整");
        }

        // 使用 AuthContext 的 login 方法保存认证信息并跳转
        login(authData);
      } catch (err) {
        console.error("处理登录成功回调失败:", err);
        const errorMessage = err instanceof Error ? err.message : "登录失败";
        setError(errorMessage);

        // 3秒后跳转回登录页
        setTimeout(() => {
          router.push("/login");
        }, 3000);
      }
    };

    handleSuccess();
  }, [searchParams, login, router]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="text-red-500 text-lg">登录失败</div>
          <div className="text-muted-foreground">{error}</div>
          <div className="text-sm text-muted-foreground">
            3秒后自动跳转到登录页...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center space-y-4">
        <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
        <div className="text-lg">登录成功！</div>
        <div className="text-sm text-muted-foreground">
          正在跳转到控制台...
        </div>
      </div>
    </div>
  );
}
