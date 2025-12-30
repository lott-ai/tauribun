"use client";

import { useMutation } from "@tanstack/react-query";
import Image from "next/image";

import { Button } from "@tauribun/design-system/components/ui/button";
import tauriLogo from "@/images/tauri.svg";
import { orpc } from "@/lib/orpc";

export default function Home() {
  const { mutate } = useMutation(
    orpc.ping.mutationOptions({
      onSuccess: (data) => {
        console.log("ping.success", data);
      },
      onError: (error) => {
        console.error("ping.error", error);
      },
    })
  );

  return (
    <div className="grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20)">
      <main className="flex flex-col gap-8 row-start-2 items-center sm:items-start">
        <Image
          className="dark:invert"
          src={tauriLogo}
          alt="Tauri logo"
          width={180}
          height={38}
          priority
        />

        <div className="flex flex-col gap-2 items-start">
          <Button
            type="button"
            onClick={() => mutate({ message: "Hello, world!" })}
            title="Ping the Bun sidecar"
          >
            Ping the Bun sidecar
          </Button>
        </div>
      </main>
    </div>
  );
}
