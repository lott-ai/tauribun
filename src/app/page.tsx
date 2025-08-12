"use client";

import Image from "next/image";
import { useCallback, useRef } from "react";

import { type Client, createSidecarClient } from "@/shared/orpc/client";

export default function Home() {
  const clientRef = useRef<Client | null>(null);

  if (!clientRef.current && typeof window !== "undefined") {
    clientRef.current = createSidecarClient("binaries/bun");
  }

  const handleClick = useCallback(() => {
    clientRef.current
      ?.sayHello({
        message: "hello",
      })
      .then((response) => {
        console.log("sayHello.response", response);
      })
      .catch((error) => {
        console.error("sayHello.error", error);
      });
  }, []);

  return (
    <div className="grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20 font-[family-name:var(--font-geist-sans)]">
      <main className="flex flex-col gap-8 row-start-2 items-center sm:items-start">
        <Image
          className="dark:invert"
          src="/next.svg"
          alt="Next.js logo"
          width={180}
          height={38}
          priority
        />

        <div className="flex flex-col gap-2 items-start">
          <button
            type="button"
            onClick={handleClick}
            title="Ping the Bun sidecar"
          >
            Start the Bun sidecar server
          </button>
        </div>
      </main>
    </div>
  );
}
