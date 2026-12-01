"use client";

import { useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRightIcon } from "@phosphor-icons/react/ArrowUpRight";
import { MagnifyingGlassIcon } from "@phosphor-icons/react/MagnifyingGlass";
import { XIcon } from "@phosphor-icons/react/X";
import { templateCategories, type DemoIdentity, type TemplateCategory } from "@/data/templates";
import styles from "./ExploreGrid.module.css";

type DiscoveryCardProps = {
  href: string;
  name: string;
  tagline: string;
  image?: string;
  preview?: ReactNode;
};

function DiscoveryCard({ href, name, tagline, image, preview }: DiscoveryCardProps) {

  return (
    <article className={styles.card}>
      <Link href={href} className={styles.cardLink} aria-label={`View profile for ${name}`}>
        {(image || preview) && (
          <div className={styles.media} aria-hidden="true" inert>
            {image ? <Image src={image} alt="" fill sizes="(max-width: 767px) 100vw, (max-width: 1023px) 70vw, 43vw" /> : preview}
          </div>
        )}
        <div className={styles.cardBody}>
          <div>
            <h2 className={styles.cardTitle}>{name}</h2>
            <p className={styles.tagline}>{tagline}</p>
          </div>
          <span className={styles.cardArrow} aria-hidden="true"><ArrowUpRightIcon size={17} /></span>
        </div>
      </Link>
    </article>
  );
}

type ExploreItem = {
  slug: string;
  identity: Pick<DemoIdentity, "name" | "role" | "bio">;
  category: TemplateCategory;
  tags: readonly string[];
  design: string;
  image?: string;
  preview?: ReactNode;
};

const categories = ["All", ...templateCategories] as const;

function searchText(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
}

export default function ExploreGrid({ items, initialQuery = "" }: { items: ExploreItem[]; initialQuery?: string }) {
  const [category, setCategory] = useState<(typeof categories)[number]>("All");
  const [query, setQuery] = useState(initialQuery);
  const searchInput = useRef<HTMLInputElement>(null);
  const terms = searchText(query.trim()).split(/\s+/u).filter(Boolean);
  const matches = items.filter(({ identity, tags, category: itemCategory, design }) => {
    const text = searchText([identity.name, identity.role, identity.bio, ...tags, itemCategory, design].join(" "));
    return terms.every(term => text.includes(term));
  });
  const visible = category === "All" ? matches : matches.filter(item => item.category === category);

  function clearSearch() {
    setQuery("");
    searchInput.current?.focus();
  }

  function resetFilters() {
    setCategory("All");
    clearSearch();
  }

  return (
    <>
      <header className="catalog-title">
        <h1>Explore</h1>
        <p>Personal pages from creators, students, and independent businesses.</p>
      </header>
      <div className={styles.toolbar}>
        <div className={styles.search} role="search">
          <MagnifyingGlassIcon size={20} aria-hidden="true" />
          <input
            ref={searchInput}
            type="search"
            value={query}
            onChange={event => setQuery(event.target.value)}
            aria-label="Search profiles"
            aria-controls="explore-results"
            placeholder="Search by name or interest"
          />
          {!!query && (
            <button type="button" className={styles.clear} aria-label="Clear search" onClick={clearSearch}>
              <XIcon size={17} aria-hidden="true" />
            </button>
          )}
        </div>
        <div className="catalog-filters" role="group" aria-label="Filter profiles by category">
          {categories.map(value => (
            <button key={value} type="button" aria-pressed={category === value} aria-controls="explore-results" onClick={() => setCategory(value)}>
              {value}
            </button>
          ))}
        </div>
      </div>
      <p className="catalog-count" role="status">{visible.length} {visible.length === 1 ? "profile" : "profiles"}</p>
      <div id="explore-results" className={visible.length ? styles.grid : undefined}>
        {visible.length ? visible.map(item => (
          <DiscoveryCard
            key={item.slug}
            href={`/p/${item.slug}`}
            name={item.identity.name}
            tagline={item.identity.role}
            image={item.image}
            preview={item.preview}
          />
        )) : (
          <div className={styles.empty}>
            <MagnifyingGlassIcon size={27} aria-hidden="true" />
            <h2>No profiles found</h2>
            <p>Try a different search or category.</p>
            <button type="button" onClick={resetFilters}>Reset search and filters</button>
          </div>
        )}
      </div>
    </>
  );
}
