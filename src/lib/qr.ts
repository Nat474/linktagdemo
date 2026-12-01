import "server-only";

import QRCode from "qrcode";
import { publicProfileUrl } from "@/data/directory";
import { noStore } from "./workspaceServer";

const options = { errorCorrectionLevel: "M", margin: 4, color: { dark: "#000000ff", light: "#ffffffff" } } as const;

export async function qrDownload(request: Request, path: string, filename: string, inline = false) {
  const format = new URL(request.url).searchParams.get("format") ?? "png";
  if (format !== "png" && format !== "svg") return new Response("Unsupported QR format.", { status: 400, headers: noStore });
  const url = publicProfileUrl(path);
  const body = format === "svg"
    ? await QRCode.toString(url, { ...options, type: "svg" })
    : new Uint8Array(await QRCode.toBuffer(url, { ...options, type: "png", width: 1536 }));
  return new Response(body, { headers: {
    ...noStore,
    "Content-Type": format === "svg" ? "image/svg+xml" : "image/png",
    "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${filename}.${format}"`,
    "X-Content-Type-Options": "nosniff",
  } });
}
