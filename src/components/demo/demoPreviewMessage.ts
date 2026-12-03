import { demoEditLimits, type DemoEdits } from "@/data/demoEdits";

export const demoPreviewConnect = "linktag-demo-preview-connect";
export const demoPreviewReady = "linktag-demo-preview-ready";
export const demoPreviewUpdate = "linktag-demo-preview-update";

export function isDemoEdits(value: unknown): value is DemoEdits {
  if (!value || typeof value !== "object") return false;
  const fields = value as Record<string, unknown>;
  return Object.entries(demoEditLimits).every(([key, max]) => {
    const field = fields[key];
    return typeof field === "string" && field.length <= max;
  });
}
