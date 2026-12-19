import type { ReactNode } from "react";

export function EmptyFrame(_props: { title: string; hint?: string; action?: ReactNode }): never {
  throw new Error("VortexNotImplemented");
}
