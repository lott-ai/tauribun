"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import type * as React from "react";
import { useEffect, useState } from "react";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnMount: true,
      refetchOnReconnect: true,
      refetchOnWindowFocus: false,

      staleTime: 60 * 1000, // 1 minute
    },
  },
});

if (typeof window !== "undefined") {
  // @ts-expect-error - add queryClient to window for debugging
  window.queryClient = queryClient;
}

export default function ReactQueryProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      {isClient ? children : null}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
