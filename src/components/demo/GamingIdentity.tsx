export default function GamingIdentity({ asPreview = false }: { asPreview?: boolean }) {
  return (
    <article className="gaming-identity">
      <div className="gaming-mark" aria-hidden="true">✦</div>
      <p>@jamie-after-dark</p>
      {asPreview ? <h2 className="gaming-title">Jamie <span>after dark</span></h2> : <h1 className="gaming-title">Jamie <span>after dark</span></h1>}
      <p>Co-op nights, cozy games, and a growing collection of pixel art.</p>
      <section><h2>In rotation</h2><p>Cozy adventures · Couch co-op · Puzzle games</p></section>
      <section><h2>Currently making</h2><p>A pixel-art night market, one tiny storefront at a time.</p></section>
    </article>
  );
}
