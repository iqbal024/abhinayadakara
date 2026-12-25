"use client";

import { Button } from "@/components/ui/button";

export function PrintButton({ label, icon }: { label: string; icon?: React.ReactNode }) {
  return (
    <Button variant="brand" onClick={() => window.print()}>
      {icon}
      {label}
    </Button>
  );
}
