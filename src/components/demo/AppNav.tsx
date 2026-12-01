"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { CaretDownIcon } from "@phosphor-icons/react/CaretDown";
import { CompassIcon } from "@phosphor-icons/react/Compass";
import { LayoutIcon } from "@phosphor-icons/react/Layout";
import { SquaresFourIcon } from "@phosphor-icons/react/SquaresFour";
import { UserCircleIcon } from "@phosphor-icons/react/UserCircle";
import { signOut } from "@/app/auth/actions";
import ThemeToggle from "../ThemeToggle";

const links = [
  { href: "/dashboard", label: "Home", short: "Home", icon: SquaresFourIcon },
  { href: "/explore", label: "Explore", short: "Explore", icon: CompassIcon },
  { href: "/templates", label: "Templates", short: "Templates", icon: LayoutIcon },
  { href: "/dashboard/profile", label: "My Profiles", short: "Profiles", icon: UserCircleIcon },
];

export function ProfileDropdown({ publicProfilePath, mobile = false, accountEmail }: { publicProfilePath: string; mobile?: boolean; accountEmail?: string }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const groups = [
    [
      ...(accountEmail ? [] : [{ href: publicProfilePath, label: "View public profile" }]),
      { href: "/dashboard/keychain", label: "Keychains" },
      { href: "/shop", label: "Shop" },
      { href: "/dashboard/plans", label: "Plans" },
    ],
    [
      { href: "/dashboard/settings", label: "Settings" },
      ...(accountEmail ? [] : [{ href: "/sign-in", label: "Sign in" }]),
    ],
  ];

  useEffect(() => {
    if (!open) return;
    function closeOutside(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);

  return (
    <div ref={root} className={`profile-dropdown${mobile ? " profile-dropdown-mobile" : ""}`} onKeyDown={event => {
      if (event.key === "Escape" && open) {
        event.stopPropagation();
        setOpen(false);
        trigger.current?.focus();
      }
    }}>
      <button ref={trigger} type="button" className="profile-dropdown-trigger" aria-expanded={open} aria-controls={id} onClick={() => setOpen(value => !value)}>
        <span className="demo-avatar" aria-hidden="true">{accountEmail ? accountEmail.slice(0, 2).toUpperCase() : "JP"}</span>
        <span>{mobile ? "Profile" : accountEmail ? "My account" : "Jamie Park"}</span>
        {!mobile && <CaretDownIcon size={16} aria-hidden="true" />}
      </button>
      <div id={id} className="profile-dropdown-panel" hidden={!open}>
        <div className="profile-dropdown-account"><strong>{accountEmail || "Jamie Park"}</strong><span>{accountEmail ? "LinkTag account" : "Demo account"}</span></div>
        {groups.map(group => (
          <div className="profile-dropdown-group" key={group[0].href}>
            {group.map(({ href, label }) => <Link key={href} href={href} onClick={() => setOpen(false)}>{label}</Link>)}
          </div>
        ))}
        {accountEmail && <form className="profile-dropdown-group" action={signOut} data-sign-out><button type="submit">Sign out</button></form>}
        <div className="profile-dropdown-appearance"><span>Appearance</span><ThemeToggle /></div>
      </div>
    </div>
  );
}

export default function AppNav({ mobile = false, publicProfilePath = "", accountEmail }: { mobile?: boolean; publicProfilePath?: string; accountEmail?: string }) {
  const pathname = usePathname();

  return (
    <nav className={mobile ? "demo-mobile-nav" : "demo-nav"} aria-label="Main navigation">
      {links.map(({ href, label, short, icon: Icon }) => {
        const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(href + "/"))
          || (href === "/dashboard/profile" && pathname === "/dashboard/editor");
        return <Link href={href} key={href} aria-current={active ? "page" : undefined} aria-label={label}><Icon size={20} weight={active ? "fill" : "regular"} aria-hidden="true" /><span>{mobile ? short : label}</span></Link>;
      })}
      {mobile && <ProfileDropdown mobile publicProfilePath={publicProfilePath} accountEmail={accountEmail} />}
    </nav>
  );
}
