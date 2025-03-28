import { QueryClient, QueryFunction } from "@tanstack/react-query";

async function throwIfResNotOk(res: Response, ignoreStatusCodes: number[] = []) {
  if (!res.ok && !ignoreStatusCodes.includes(res.status)) {
    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
}

// Método principal de API request que acepta todos los parámetros
export async function apiRequest(
  method: string,
  url: string,
  data?: unknown,
  ignoreStatusCodes: number[] = [],
  asFormData: boolean = false
): Promise<Response> {
  const fetchConfig: RequestInit = {
    method,
    credentials: "include",
  };
  
  if (data) {
    if (asFormData) {
      // FormData will set its own headers with appropriate boundary
      fetchConfig.body = data as FormData;
    } else {
      fetchConfig.headers = { "Content-Type": "application/json" };
      fetchConfig.body = JSON.stringify(data);
    }
  }

  const res = await fetch(url, fetchConfig);

  await throwIfResNotOk(res, ignoreStatusCodes);
  return res;
}

// Métodos auxiliares para los verbos HTTP comunes
export const api = {
  get: (url: string, ignoreStatusCodes: number[] = []) => 
    apiRequest("GET", url, undefined, ignoreStatusCodes),
    
  post: (url: string, data?: unknown, ignoreStatusCodes: number[] = [], asFormData: boolean = false) => 
    apiRequest("POST", url, data, ignoreStatusCodes, asFormData),
    
  put: (url: string, data?: unknown, ignoreStatusCodes: number[] = [], asFormData: boolean = false) => 
    apiRequest("PUT", url, data, ignoreStatusCodes, asFormData),
    
  delete: (url: string, ignoreStatusCodes: number[] = []) => 
    apiRequest("DELETE", url, undefined, ignoreStatusCodes)
};

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    const res = await fetch(queryKey[0] as string, {
      credentials: "include",
    });

    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      return null;
    }

    await throwIfResNotOk(res);
    return await res.json();
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});
