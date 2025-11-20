"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import {
  ArrowLeft,
  Copy,
  Key,
  Loader2,
  Plus,
  Trash2,
  Check,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";
import useFetch from "@/hooks/useFetch";
import { post, remove } from "@/lib/request";
import { ApiKey, ApiKeysResponse } from "@/lib/types/api-key";

export default function ApiKeysPage() {
  const router = useRouter();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newKeyLabel, setNewKeyLabel] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [copiedKeyId, setCopiedKeyId] = useState<number | null>(null);

  // 获取 API 密钥列表 - 使用 useFetch
  const {
    data: keysData,
    loading: keysLoading,
    error: keysError,
    execute: refetchKeys,
  } = useFetch<ApiKeysResponse>("/api/api-keys", "GET", undefined, undefined, {
    immediate: true,
  });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/login");
    }
  }, [authLoading, isAuthenticated, router]);

  // 创建 API 密钥 - 使用 request.ts
  const handleCreateKey = async () => {
    if (isCreating) return;

    try {
      setIsCreating(true);
      const label = newKeyLabel.trim() || "default";

      await post<ApiKey>("/api/api-keys", { label });

      toast.success(`API 密钥 "${label}" 创建成功`);
      setNewKeyLabel("");
      setIsCreateDialogOpen(false);

      // 刷新列表
      await refetchKeys();
    } catch (error) {
      console.error("创建 API 密钥失败:", error);
      toast.error("创建失败，请重试");
    } finally {
      setIsCreating(false);
    }
  };

  // 删除 API 密钥 - 使用 request.ts
  const handleDeleteKey = async (id: number, label: string) => {
    if (!confirm(`确定要删除密钥 "${label}" 吗？此操作不可恢复。`)) {
      return;
    }

    try {
      await remove(`/api/api-keys/${id}`);
      toast.success(`API 密钥 "${label}" 已删除`);

      // 刷新列表
      await refetchKeys();
    } catch (error) {
      console.error("删除 API 密钥失败:", error);
      toast.error("删除失败，请重试");
    }
  };

  // 复制密钥到剪贴板
  const handleCopyKey = async (keyId: number, keyValue: string) => {
    try {
      await navigator.clipboard.writeText(keyValue);
      setCopiedKeyId(keyId);
      toast.success("密钥已复制到剪贴板");

      // 2秒后恢复图标
      setTimeout(() => {
        setCopiedKeyId(null);
      }, 2000);
    } catch (error) {
      console.error("复制失败:", error);
      toast.error("复制失败，请手动复制");
    }
  };

  // 格式化日期
  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return "从未使用";

    const date = new Date(dateStr);

    return date.toLocaleString("zh-CN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
          <p>加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航栏 */}
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center h-16">
            <Button
              variant="ghost"
              onClick={() => router.push("/dashboard")}
              className="mr-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              返回
            </Button>
            <h1 className="text-xl font-bold">API 密钥管理</h1>
          </div>
        </div>
      </header>

      {/* 主内容区域 */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          {/* 顶部操作栏 */}
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold">API 密钥</h2>
              <p className="text-gray-600 mt-1">
                管理您的 API 访问密钥，请妥善保管密钥
              </p>
            </div>

            {/* 创建密钥对话框 */}
            <Dialog
              open={isCreateDialogOpen}
              onOpenChange={setIsCreateDialogOpen}
            >
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  创建密钥
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>创建新的 API 密钥</DialogTitle>
                  <DialogDescription>
                    为您的密钥设置一个易于识别的标签
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="label">标签</Label>
                    <Input
                      id="label"
                      placeholder="例如: server-1, production, test"
                      value={newKeyLabel}
                      onChange={(e) => setNewKeyLabel(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          handleCreateKey();
                        }
                      }}
                    />
                    <p className="text-sm text-muted-foreground">
                      留空将使用默认标签 "default"
                    </p>
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setIsCreateDialogOpen(false)}
                    disabled={isCreating}
                  >
                    取消
                  </Button>
                  <Button onClick={handleCreateKey} disabled={isCreating}>
                    {isCreating ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        创建中...
                      </>
                    ) : (
                      "创建"
                    )}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {/* 密钥列表 */}
          {keysLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : keysError ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-red-500">加载失败: {keysError.message}</p>
                <Button onClick={() => refetchKeys()} className="mt-4">
                  重试
                </Button>
              </CardContent>
            </Card>
          ) : !keysData?.keys || keysData.keys.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-gray-500">
                <Key className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg mb-2">还没有 API 密钥</p>
                <p className="text-sm">点击上方"创建密钥"按钮开始</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {keysData.keys.map((apiKey) => (
                <Card key={apiKey.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="flex items-center">
                          <Key className="h-5 w-5 mr-2 text-primary" />
                          {apiKey.label}
                        </CardTitle>
                        <CardDescription className="mt-2">
                          创建于 {formatDate(apiKey.created_at)}
                          {" · "}
                          最后使用: {formatDate(apiKey.last_used_at)}
                        </CardDescription>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteKey(apiKey.id, apiKey.label)}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 px-4 py-2 bg-gray-100 rounded font-mono text-sm overflow-x-auto">
                        {apiKey.key}
                      </code>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleCopyKey(apiKey.id, apiKey.key)}
                      >
                        {copiedKeyId === apiKey.id ? (
                          <>
                            <Check className="h-4 w-4 mr-2" />
                            已复制
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4 mr-2" />
                            复制
                          </>
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
