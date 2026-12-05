"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/i18n";

export function CopyReference({ value }: { value: string }) {
  const [done, setDone] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const input = document.createElement("input");
      input.value = value;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      input.remove();
    }
    setDone(true);
  }

  return (
    <Button type="button" variant="outline" className="h-12 px-4 text-base" onClick={copy}>
      {done ? t("sent.copied") : t("sent.copy")}
    </Button>
  );
}
