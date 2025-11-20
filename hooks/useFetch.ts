import { useState, useEffect, useCallback, useRef, useMemo } from "react";

import { toast } from "sonner";

import { get, post, put, remove, FetchOptions } from "@/lib/request";

// HTTP 方法类型
type HttpMethod = "GET" | "POST" | "PUT" | "DELETE";

// Hook 配置选项
interface UseFetchConfig {
  immediate?: boolean; // 是否立即执行请求，默认 GET 为 true，其他为 false
  showErrorToast?: boolean; // 是否显示错误 toast，默认 true
  showSuccessToast?: boolean; // 是否显示成功 toast，默认 false
  successMessage?: string; // 自定义成功消息
  enableCache?: boolean; // 是否启用缓存，默认 false
  cacheKey?: string; // 自定义缓存 key
  debounce?: number; // 防抖延迟（毫秒），默认 0
}

// 返回值类型
interface UseFetchReturn<T, U = undefined> {
  data: T | null;
  loading: boolean;
  error: Error | null;
  execute: (runtimeData?: U) => Promise<void>; // 手动执行请求，支持运行时数据
  reset: () => void; // 重置状态
  cancel: () => void; // 取消请求
  clearCache: () => void; // 清除缓存
}

// 简单的缓存实现
const cache = new Map<string, { data: unknown; timestamp: number }>();
const CACHE_DURATION = 5 * 60 * 1000; // 5分钟缓存

// 清理过期缓存
const clearExpiredCache = () => {
  const now = Date.now();
  for (const [key, value] of cache.entries()) {
    if (now - value.timestamp > CACHE_DURATION) {
      cache.delete(key);
    }
  }
};

function useFetch<T, U = undefined>(
  url: string,
  method: HttpMethod = "GET",
  body?: U,
  options?: FetchOptions,
  config?: UseFetchConfig,
): UseFetchReturn<T, U> {
  // 配置默认值
  const {
    immediate = method === "GET", // GET 请求默认立即执行
    showErrorToast = true,
    showSuccessToast = false,
    successMessage,
    enableCache = false,
    cacheKey,
    debounce = 0,
  } = config || {};

  // 状态管理
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);

  // refs 用于追踪和取消请求
  const abortControllerRef = useRef<AbortController | null>(null);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isMountedRef = useRef<boolean>(true);

  // 缓存键生成
  const finalCacheKey = useMemo(() => {
    if (!enableCache) return "";
    if (cacheKey) return cacheKey;

    const bodyStr = body ? JSON.stringify(body) : "";
    const optionsStr = options ? JSON.stringify(options) : "";

    return `${method}:${url}:${bodyStr}:${optionsStr}`;
  }, [method, url, body, options, cacheKey, enableCache]);

  // 从缓存获取数据
  const getCachedData = useCallback((): T | null => {
    if (!enableCache || !finalCacheKey) return null;

    clearExpiredCache();
    const cached = cache.get(finalCacheKey);

    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      return cached.data as T;
    }

    return null;
  }, [enableCache, finalCacheKey]);

  // 设置缓存数据
  const setCachedData = useCallback(
    (responseData: T) => {
      if (!enableCache || !finalCacheKey) return;

      cache.set(finalCacheKey, {
        data: responseData,
        timestamp: Date.now(),
      });
    },
    [enableCache, finalCacheKey],
  );

  // 执行请求的核心函数
  const executeRequest = useCallback(
    async (runtimeData?: U) => {
      // 使用运行时数据或默认body数据
      const requestBody = runtimeData !== undefined ? runtimeData : body;
      // 检查缓存
      if (enableCache) {
        const cachedData = getCachedData();
        if (cachedData) {
          setData(cachedData);
          setLoading(false);
          setError(null);

          return;
        }
      }

      // 取消之前的请求
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      // 创建新的 AbortController
      abortControllerRef.current = new AbortController();
      const { signal } = abortControllerRef.current;

      // 设置加载状态
      setLoading(true);
      setError(null);

      try {
        let response: T;

        // 将 signal 添加到请求选项中
        const requestOptions: FetchOptions = {
          ...options,
          signal,
        };

        switch (method) {
          case "GET":
            response = await get<T>(url, requestOptions);
            break;
          case "POST":
            if (requestBody === undefined) {
              const error = new Error("POST 请求必须包含请求体");
              setError(error);
              if (showErrorToast) {
                toast.error(error.message);
              }

              return;
            }

            response = await post<T, U>(url, requestBody, requestOptions);
            break;
          case "PUT":
            if (requestBody === undefined) {
              const error = new Error("PUT 请求必须包含请求体");
              setError(error);
              if (showErrorToast) {
                toast.error(error.message);
              }

              return;
            }

            response = await put<T, U>(url, requestBody, requestOptions);
            break;
          case "DELETE":
            response = await remove<T>(url, requestOptions);
            break;
          default:
            const error = new Error(`不支持的请求方法: ${method}`);
            setError(error);
            if (showErrorToast) {
              toast.error(error.message);
            }

            return;
        }

        // 只有在组件仍然挂载时才更新状态
        if (isMountedRef.current && !signal.aborted) {
          setData(response);
          setCachedData(response);

          // 显示成功 toast
          if (showSuccessToast) {
            const message = successMessage || "操作成功";
            toast.success(message);
          }
        }
      } catch (err) {
        // 忽略已取消的请求
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        const error = err as Error;
        const errorMessage = error.message || "请求失败";

        if (isMountedRef.current) {
          setError(error);
          if (showErrorToast) {
            toast.error(`请求错误: ${errorMessage}`);
          }
        }
      } finally {
        if (isMountedRef.current) {
          setLoading(false);
        }
      }
    },
    [
      url,
      method,
      body,
      options,
      showErrorToast,
      showSuccessToast,
      successMessage,
      enableCache,
      getCachedData,
      setCachedData,
    ],
  );

  // 带防抖的执行函数
  const execute = useCallback(
    async (runtimeData?: U) => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }

      if (debounce > 0) {
        debounceTimerRef.current = setTimeout(() => {
          executeRequest(runtimeData);
        }, debounce);
      } else {
        await executeRequest(runtimeData);
      }
    },
    [executeRequest, debounce],
  );

  // 重置状态
  const reset = useCallback(() => {
    setData(null);
    setLoading(false);
    setError(null);
  }, []);

  // 清除缓存
  const clearCache = useCallback(() => {
    if (enableCache && finalCacheKey) {
      cache.delete(finalCacheKey);
    }
  }, [enableCache, finalCacheKey]);

  // 取消请求
  const cancel = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    setLoading(false);
  }, []);

  // 组件挂载时的自动执行
  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, [immediate, execute]);

  // 组件挂载状态管理
  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
      cancel();
    };
  }, [cancel]);

  return {
    data,
    loading,
    error,
    execute,
    reset,
    cancel,
    clearCache,
  };
}

export default useFetch;

export type { HttpMethod, UseFetchConfig, UseFetchReturn };
