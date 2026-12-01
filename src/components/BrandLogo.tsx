import Image from "next/image";
import logo from "../../public/images/brand/linktag-logo-transparent.png";

export default function BrandLogo({ footer = false }: { footer?: boolean }) {
  return (
    <Image
      src={logo}
      alt="LinkTag"
      className={footer ? "brand-logo brand-logo-footer" : "brand-logo"}
      sizes={footer ? "86px" : "(max-width: 767px) 108px, 146px"}
      priority={!footer}
    />
  );
}
