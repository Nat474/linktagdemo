import type { ReactNode } from "react";
import { DemoCanvasLink, DemoCanvasText } from "./DemoProfileCanvas";

export function SampleProfileText({ demo, field, children }: { demo: boolean; field: "headline" | "intro"; children: ReactNode }) {
  return demo ? <DemoCanvasText field={field}>{children}</DemoCanvasText> : children;
}

export function SampleProfileLink({ demo, href, className, children }: { demo: boolean; href: string; className?: string; children: ReactNode }) {
  return demo ? <DemoCanvasLink className={className}>{children}</DemoCanvasLink> : <a className={className} href={href}>{children}</a>;
}
