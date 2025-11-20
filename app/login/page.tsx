"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Chrome } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleLogin = () => {
    setIsLoading(true);
    // 直接导航到后端的 Google 登录 URL
    // 后端会返回 307 跳转到 Google OAuth 页面，并设置 state Cookie
    window.location.href = `${API_BASE_URL}/api/auth/google/login`;
  };

  const handleEmailLogin = (e: React.FormEvent) => {
    e.preventDefault();

    // 模拟邮箱登录
    const mockUser = {
      name: "邮箱用户",
      email: email,
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(email)}`,
    };

    localStorage.setItem("user", JSON.stringify(mockUser));
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen flex">
      {/* 左侧纯色背景 */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-600 to-purple-700 items-center justify-center p-12">
        <div className="text-white">
          <h1 className="text-5xl font-bold mb-6">欢迎回来</h1>
          <p className="text-xl opacity-90">登录您的开发者平台账户</p>
        </div>
      </div>

      {/* 右侧登录表单 */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <Card>
            <CardHeader className="space-y-1">
              <CardTitle className="text-2xl font-bold">登录</CardTitle>
              <CardDescription>选择您喜欢的方式登录</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* 谷歌登录按钮 */}
              <Button
                variant="outline"
                className="w-full h-12"
                onClick={handleGoogleLogin}
                disabled={isLoading}
              >
                <Chrome className="mr-2 h-5 w-5" />
                {isLoading ? "正在跳转..." : "使用 Google 登录"}
              </Button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">
                    或使用邮箱登录
                  </span>
                </div>
              </div>

              {/* 邮箱登录表单 */}
              <form onSubmit={handleEmailLogin} className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="email" className="text-sm font-medium">
                    邮箱
                  </label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="password" className="text-sm font-medium">
                    密码
                  </label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                <Button type="submit" className="w-full h-10">
                  登录
                </Button>
              </form>

              <div className="text-center text-sm text-muted-foreground">
                还没有账户？{" "}
                <a href="#" className="text-primary hover:underline">
                  立即注册
                </a>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
