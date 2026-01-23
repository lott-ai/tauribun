import "./index.css";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { APITester } from "./APITester";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./components/ui/card";
import tauribunLogo from "./logo.png";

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

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="container mx-auto p-8 text-center relative z-10">
        <div className="flex justify-center items-center gap-8 mb-8">
          <img
            src={tauribunLogo}
            alt="Bun Logo"
            className="h-36 p-6 transition-all duration-300 hover:drop-shadow-[0_0_2em_#646cffaa] scale-120"
          />
        </div>
        <Card>
          <CardHeader className="gap-4">
            <CardTitle className="text-3xl font-bold">Tauri + Bun</CardTitle>
            <CardDescription>
              Edit{" "}
              <code className="rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono">
                src-bun/router.ts
              </code>{" "}
              to change available options
            </CardDescription>
          </CardHeader>
          <CardContent>
            <APITester />
          </CardContent>
        </Card>
      </div>
    </QueryClientProvider>
  );
}
