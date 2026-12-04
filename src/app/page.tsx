const channels = [
  { name: "Instagram", detail: "Comments + eligible messaging", status: "Connect later", mark: "IG" },
  { name: "Facebook", detail: "Page comments + Messenger", status: "Connect later", mark: "f" },
  { name: "YouTube", detail: "Comment replies (no creator DMs)", status: "Connect later", mark: "▶" },
  { name: "TikTok", detail: "Depends on approved API access", status: "Access check", mark: "♪" }
];

const workflow = [
  ["01", "Identify the exact post or reel", "Use the platform post ID and its caption/context."],
  ["02", "Understand the comment", "Classify intent: price, size, availability, praise, complaint, or other."],
  ["03", "Use only verified post knowledge", "Never guess prices, sizes, stock, delivery, or policies."],
  ["04", "Draft a personal reply and follow-up", "Generate a contextual public reply and, where the platform permits, a related DM."]
];

export default function Home() {
  return (
    <main className="shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-icon">S</span><span>SocialPilot <b>AI</b></span></div>
        <div className="side-label">WORKSPACE</div>
        <a className="nav active" href="#overview">◫ <span>Overview</span></a>
        <a className="nav" href="#channels">◎ <span>Channels</span></a>
        <a className="nav" href="#workflow">✧ <span>Automation</span></a>
        <a className="nav" href="#knowledge">▤ <span>Post knowledge</span></a>
        <div className="sidebar-bottom"><span className="pulse" /> Setup in progress</div>
      </aside>

      <section className="main" id="overview">
        <header className="topbar"><div><div className="eyebrow">YOUR SOCIAL WORKSPACE</div><h1>Overview</h1></div><div className="avatar">SP</div></header>

        <section className="welcome">
          <div className="welcome-copy">
            <div className="eyebrow light">PERSONAL SOCIAL AUTOMATION</div>
            <h2>Every reply should<br />know the post.</h2>
            <p>SocialPilot reads the specific reel, understands what someone is asking, and responds with verified context — not generic copy-paste replies.</p>
            <a href="#workflow" className="primary-button">Explore workflow <span>↗</span></a>
          </div>
          <div className="orbit" aria-hidden="true"><div className="orbit-ring ring-one" /><div className="orbit-ring ring-two" /><div className="orbit-core">✳</div><span className="orbit-tag tag-one">POST CONTEXT</span><span className="orbit-tag tag-two">SMART REPLY</span><span className="orbit-tag tag-three">PERSONAL DM</span></div>
        </section>

        <div className="section-heading" id="channels"><div><div className="eyebrow">INTEGRATIONS</div><h3>Your channels</h3></div><span className="muted">4 platforms selected</span></div>
        <div className="channel-grid">
          {channels.map((channel) => <article className="channel-card" key={channel.name}><div className="channel-top"><span className="channel-mark">{channel.mark}</span><span className="status">{channel.status}</span></div><h4>{channel.name}</h4><p>{channel.detail}</p></article>)}
        </div>

        <div className="section-heading" id="workflow"><div><div className="eyebrow">HOW IT WORKS</div><h3>Post-aware automation</h3></div></div>
        <div className="workflow">
          {workflow.map(([number, title, detail]) => <article className="workflow-row" key={number}><span className="step-number">{number}</span><div><h4>{title}</h4><p>{detail}</p></div><span className="step-arrow">↗</span></article>)}
        </div>

        <section className="knowledge" id="knowledge"><div><div className="eyebrow">NEXT MODULE</div><h3>Post knowledge base</h3><p>Each post will have its own verified facts, FAQs, and reply guidance. This is what makes a reply specific to the reel.</p></div><span className="knowledge-icon">▤</span></section>
        <footer>SocialPilot AI <span>Built for accurate, human-sounding conversations.</span></footer>
      </section>
    </main>
  );
}
