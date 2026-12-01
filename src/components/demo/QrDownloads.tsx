export default function QrDownloads({ type, value, compact = false, assets }: {
  type: "profile" | "tag";
  value: string;
  compact?: boolean;
  assets?: { png: string; svg: string };
}) {
  const path = `/api/qr/${type}/${value}`;
  return <div className="workspace-actions" role="group" aria-label={`${type === "tag" ? "Tag" : "Profile"} QR downloads`}>
    <a className="demo-button secondary" href={assets?.png ?? `${path}?format=png`} aria-label="Download QR PNG" download={assets ? true : undefined}>{compact ? "PNG" : "Download QR PNG"}</a>
    <a className="demo-button secondary" href={assets?.svg ?? `${path}?format=svg`} aria-label="Download QR SVG" download={assets ? true : undefined}>{compact ? "SVG" : "Download QR SVG"}</a>
  </div>;
}
