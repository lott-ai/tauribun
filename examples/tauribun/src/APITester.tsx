import { createTanstackQueryUtils } from "@orpc/tanstack-query";
import { useMutation } from "@tanstack/react-query";
import { type FormEvent, useRef } from "react";
import { createClient } from "tauri-plugin-tauribun";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { Router } from "../src-bun/router";

const client = createClient<Router>("bun-server");
const orpc = createTanstackQueryUtils(client.orpc);

export function APITester() {
  const responseOutputRef = useRef<HTMLTextAreaElement>(null);
  const { mutateAsync: pingAsync } = useMutation(
    orpc.ping.mutationOptions({
      onSuccess: (data) => {
        console.log("orpc.ping", data);
      },
      onError: (error) => {
        console.error("orpc.ping", error);
      },
    })
  );
  const { mutateAsync: execAsync } = useMutation(
    orpc.exec.mutationOptions({
      onSuccess: (data) => {
        console.log("orpc.exec", data);
      },
      onError: (error) => {
        console.error("orpc.exec", error);
      },
    })
  );

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      const form = e.currentTarget;
      const formData = new FormData(form);
      const procedure = formData.get("procedure") as string;
      const input = formData.get("input") as string;

      if (procedure === "ping") {
        const output = await pingAsync({ message: input });
        responseOutputRef.current!.value = output;
        return;
      }

      if (procedure === "exec") {
        const [command, ...args] = input.split(" ");
        const output = await execAsync({ command: command!, args: args });
        responseOutputRef.current!.value = output;
        return;
      }
    } catch (error) {
      responseOutputRef.current!.value = String(error);
    }
  };

  return (
    <div className="flex flex-col gap-6 w-[400px]">
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <Label htmlFor="procedure" className="sr-only">
          Procedure
        </Label>
        <Select name="procedure" defaultValue="exec">
          <SelectTrigger className="w-[100px]" id="procedure">
            <SelectValue placeholder="Procedure" />
          </SelectTrigger>
          <SelectContent align="start">
            <SelectItem value="exec">exec</SelectItem>
            <SelectItem value="ping">ping</SelectItem>
          </SelectContent>
        </Select>

        <Label htmlFor="input" className="sr-only">
          Input
        </Label>
        <Input
          id="input"
          type="text"
          name="input"
          defaultValue="ls -l"
          placeholder="ls -l"
        />
        <Button type="submit" variant="secondary">
          Send
        </Button>
      </form>

      <Label htmlFor="output" className="sr-only">
        Output
      </Label>
      <Textarea
        ref={responseOutputRef}
        id="output"
        readOnly
        placeholder="Output will appear here..."
        className="min-h-[140px] font-mono resize-y"
      />
    </div>
  );
}
