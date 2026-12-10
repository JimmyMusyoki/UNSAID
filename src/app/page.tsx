"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, ArrowLeft, ArrowUpRight, Check, ChevronDown, Clock3, Eye, EyeOff, Flag, Heart, Menu, Moon, Plus, Send, ShieldCheck, Sparkles, Sun, X } from "lucide-react";

type Category = "Life" | "Love" | "Family" | "Work" | "Myself";
type ReactionKey = "love" | "hug" | "understand" | "strength";
type Post = { id: string; category: Category; content: string; createdAt: number; expiresAt: number; warning?: string; reactions: Record<ReactionKey, number>; mine: ReactionKey[] };

const categories: Category[] = ["Life", "Love", "Family", "Work", "Myself"];
const lifespans = [
  { label: "24 hours", ms: 86_400_000 },
  { label: "3 days", ms: 259_200_000 },
  { label: "7 days", ms: 604_800_000 },
  { label: "14 days", ms: 1_209_600_000 },
  { label: "30 days", ms: 2_592_000_000 },
];
const reactionOptions: { key: ReactionKey; icon: string; label: string }[] = [
  { key: "love", icon: "♥", label: "Sending love" },
  { key: "hug", icon: "🫂", label: "Sending a hug" },
  { key: "understand", icon: "♡", label: "I understand" },
  { key: "strength", icon: "✳", label: "Stay strong" },
];
const starterPosts: Post[] = [
  { id: "a1", category: "Life", content: "Some days I get so good at saying “I'm fine” that I almost believe myself. Today, I'm not fine. And I'm letting that be true for a minute.", createdAt: Date.now() - 13 * 60_000, expiresAt: Date.now() + 8 * 86_400_000, reactions: { love: 18, hug: 12, understand: 27, strength: 4 }, mine: [] },
  { id: "a2", category: "Love", content: "I still look for you in little things. The song in the grocery store. The blue mug nobody else liked. I think healing is happening anyway, just much more quietly than I expected.", createdAt: Date.now() - 51 * 60_000, expiresAt: Date.now() + 2 * 86_400_000, reactions: { love: 32, hug: 21, understand: 19, strength: 9 }, mine: [] },
  { id: "a3", category: "Work", content: "I don't want the promotion. I want to wake up and not feel behind before my feet touch the floor. I wish that were an answer people respected.", createdAt: Date.now() - 2 * 3_600_000, expiresAt: Date.now() + 17 * 86_400_000, reactions: { love: 9, hug: 6, understand: 24, strength: 11 }, mine: [] },
  { id: "a4", category: "Family", content: "I can love my family and still need a little distance from them. I'm trying to stop treating those two things like they can't be true at once.", createdAt: Date.now() - 5 * 3_600_000, expiresAt: Date.now() + 5 * 86_400_000, reactions: { love: 41, hug: 14, understand: 36, strength: 7 }, mine: [] },
];

function relativeTime(timestamp: number) {
  const minutes = Math.max(1, Math.floor((Date.now() - timestamp) / 60_000));
  if (minutes < 60) return `${minutes}m ago`;
  if (minutes < 1_440) return `${Math.floor(minutes / 60)}h ago`;
  return `${Math.floor(minutes / 1_440)}d ago`;
}
function remainingTime(timestamp: number) {
  const hours = Math.max(1, Math.ceil((timestamp - Date.now()) / 3_600_000));
  return hours < 24 ? `${hours}h left` : `${Math.ceil(hours / 24)}d left`;
}

export default function Home() {
  const [posts, setPosts] = useState(starterPosts);
  const [filter, setFilter] = useState("For you");
  const [isWriting, setIsWriting] = useState(false);
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<Category>("Life");
  const [warning, setWarning] = useState("");
  const [lifespan, setLifespan] = useState("30 days");
  const [customDate, setCustomDate] = useState("");
  const [showWarning, setShowWarning] = useState(false);
  const [theme, setTheme] = useState("light");
  const [notice, setNotice] = useState("");
  const [mobileNav, setMobileNav] = useState(false);

  const visiblePosts = useMemo(() => posts.filter((post) => post.expiresAt > Date.now() && (filter === "For you" || post.category === filter)), [posts, filter]);
  const publish = () => {
    const trimmed = content.trim();
    if (!trimmed) return;
    const customExpiry = customDate ? new Date(customDate).getTime() : 0;
    const duration = lifespans.find((item) => item.label === lifespan)?.ms ?? lifespans[4].ms;
    const expiresAt = lifespan === "Custom" && customExpiry > Date.now() ? customExpiry : Date.now() + duration;
    setPosts((current) => [{ id: crypto.randomUUID(), category, content: trimmed, createdAt: Date.now(), expiresAt, warning: warning || undefined, reactions: { love: 0, hug: 0, understand: 0, strength: 0 }, mine: [] }, ...current]);
    setContent(""); setWarning(""); setShowWarning(false); setIsWriting(false); setFilter("For you");
    setNotice("Your words are out there, and they'll be gone when their time comes.");
    window.setTimeout(() => setNotice(""), 4200);
  };
  const react = (postId: string, key: ReactionKey) => setPosts((current) => current.map((post) => {
    if (post.id !== postId || post.expiresAt <= Date.now()) return post;
    const wasAdded = post.mine.includes(key);
    return { ...post, reactions: { ...post.reactions, [key]: post.reactions[key] + (wasAdded ? -1 : 1) }, mine: wasAdded ? post.mine.filter((item) => item !== key) : [...post.mine, key] };
  }));

  return (
    <main className={theme === "dark" ? "app dark" : "app"}>
      <header className="topbar">
        <a className="brand" href="#home" aria-label="UNHEARD home"><span className="brand-mark"><span /></span><span>unheard<span className="brand-period">.</span></span></a>
        <nav className={mobileNav ? "nav nav-open" : "nav"} aria-label="Main navigation">
          <a className="nav-link active" href="#home" onClick={() => setMobileNav(false)}>Home</a>
          <a className="nav-link" href="#feed" onClick={() => { setFilter("For you"); setMobileNav(false); }}>Explore</a>
          <button className="nav-link" onClick={() => { setIsWriting(true); setMobileNav(false); }}>Write</button>
          <a className="nav-link" href="#about" onClick={() => setMobileNav(false)}>About</a>
        </nav>
        <div className="top-actions">
          <button className="icon-button theme-toggle" onClick={() => setTheme(theme === "light" ? "dark" : "light")} aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}>{theme === "light" ? <Moon size={18} /> : <Sun size={18} />}</button>
          <button className="write-button" onClick={() => setIsWriting(true)}><Plus size={17} strokeWidth={2.2} /><span>Let it out</span></button>
          <button className="icon-button mobile-menu" onClick={() => setMobileNav(!mobileNav)} aria-label="Toggle navigation">{mobileNav ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
      </header>

      <section className="hero" id="home">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> A little less alone</div>
          <h1>Some things just<br />need to be <em>said.</em></h1>
          <p>A quiet corner of the internet for everything you’ve been holding in. No names. No judgement. Just people who get it.</p>
          <button className="hero-button" onClick={() => setIsWriting(true)}>Let it out <ArrowUpRight size={17} /></button>
          <div className="hero-note"><ShieldCheck size={15} /> No account. No identity. Posts disappear.</div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="art-circle circle-back" /><div className="art-circle circle-front" />
          <div className="art-sun" /><div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
          <span className="art-spark spark-one">✳</span><span className="art-spark spark-two">✦</span><span className="art-spark spark-three">·</span>
          <div className="art-caption"><span>your words,</span><br /><em>held gently.</em></div>
          <div className="art-leaf leaf-one" /><div className="art-leaf leaf-two" /><div className="art-stem" />
        </div>
        <div className="hero-bottom"><span>01 — A place to begin again</span><span className="hero-scroll">SCROLL TO LISTEN <ArrowDown size={13} /></span></div>
      </section>

      <section className="feed-section" id="feed">
        <div className="feed-heading"><div><div className="eyebrow feed-eyebrow"><span className="eyebrow-dot" /> THE COMMUNITY</div><h2>You're not the only one.</h2><p>Real words from people just like you. Here for a little while, then gone.</p></div><div className="feed-aside"><span className="live-dot" /> A quiet place, always open</div></div>
        <div className="feed-layout">
          <aside className="feed-sidebar"><span className="sidebar-label">FIND YOURSELF HERE</span><button className={`filter-link ${filter === "For you" ? "selected" : ""}`} onClick={() => setFilter("For you")}><span className="filter-symbol">✳</span> For you <span className="filter-count">{posts.length}</span></button>{categories.map((item, index) => <button key={item} className={`filter-link ${filter === item ? "selected" : ""}`} onClick={() => setFilter(item)}><span className="filter-symbol">{["◌", "♡", "⌂", "↗", "✿"][index]}</span> {item}</button>)}<div className="sidebar-divider" /><div className="sidebar-prompt"><span className="prompt-flower">✳</span><p>Something on your mind?</p><span>There’s room for it here.</span><button onClick={() => setIsWriting(true)}>Write anonymously <ArrowUpRight size={14} /></button></div></aside>
          <div className="post-list">
            <div className="list-toolbar"><span>{filter === "For you" ? "A FEW WORDS, FOR NOW" : `${filter.toUpperCase()} · A FEW WORDS`}</span><button onClick={() => setFilter("For you")}>Freshly shared <ChevronDown size={14} /></button></div>
            <AnimatePresence mode="popLayout">{visiblePosts.map((post, index) => (
              <motion.article className="post" key={post.id} layout initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.32, delay: Math.min(index * 0.055, 0.2) }}>
                <div className="post-top"><div className="post-meta"><span className={`category-dot category-${post.category.toLowerCase()}`} /><span className="post-category">{post.category}</span><span className="meta-separator">·</span><span>{relativeTime(post.createdAt)}</span></div><div className="post-expiry"><Clock3 size={13} /> {remainingTime(post.expiresAt)}</div></div>
                {post.warning && !showWarning && <button className="warning-cover" onClick={() => setShowWarning(true)}><Eye size={15} /> Content note: {post.warning}<span>Show post</span></button>}
                {(!post.warning || showWarning) && <p className="post-content">{post.content}</p>}
                <div className="post-bottom"><div className="reaction-row">{reactionOptions.map((reaction) => <button key={reaction.key} className={`reaction ${post.mine.includes(reaction.key) ? "reacted" : ""}`} onClick={() => react(post.id, reaction.key)} aria-label={`${reaction.label}, ${post.reactions[reaction.key]} reactions`}><span className="reaction-icon">{reaction.icon}</span><span className="reaction-count">{post.reactions[reaction.key]}</span></button>)}</div><button className="report-button" onClick={() => setNotice("Thanks for looking out for this space. Your report has been noted.")}><Flag size={13} /><span>Report</span></button></div>
              </motion.article>
            ))}</AnimatePresence>
            {visiblePosts.length === 0 && <div className="empty-state"><span>✳</span><h3>A little quiet here.</h3><p>Be the first to let something out in {filter}.</p><button className="hero-button" onClick={() => setIsWriting(true)}>Write anonymously <ArrowUpRight size={16} /></button></div>}
            <div className="end-note"><span>✳</span><p>Nothing lasts forever here.<br /><strong>And that’s part of the kindness.</strong></p></div>
          </div>
        </div>
      </section>
      <footer id="about"><a className="brand footer-brand" href="#home"><span className="brand-mark"><span /></span><span>unheard<span className="brand-period">.</span></span></a><span className="footer-line">A space to let it out. A little less alone.</span><span className="footer-note"><ShieldCheck size={14} /> Your words are yours, and only for a while.</span></footer>

      <AnimatePresence>{isWriting && <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) setIsWriting(false); }}>
        <motion.section className="write-modal" role="dialog" aria-modal="true" aria-labelledby="write-title" initial={{ opacity: 0, y: 22, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.98 }} transition={{ duration: 0.24 }}>
          <div className="modal-top"><button className="back-button" onClick={() => setIsWriting(false)}><ArrowLeft size={17} /> Back</button><button className="icon-button close-button" onClick={() => setIsWriting(false)} aria-label="Close writing window"><X size={19} /></button></div>
          <div className="modal-heading"><span className="eyebrow"><span className="eyebrow-dot" /> A MOMENT FOR YOU</span><h2 id="write-title">Let it out.</h2><p>You don’t have to keep it inside.</p></div>
          <label className="sr-only" htmlFor="confession">Your message</label><textarea id="confession" className="confession-input" maxLength={1200} placeholder="What’s weighing on your heart today?" value={content} onChange={(event) => setContent(event.target.value)} autoFocus />
          <div className="character-count">{content.length} / 1,200</div>
          <div className="form-row"><span className="form-label">This is about</span><div className="category-pills">{categories.map((item) => <button key={item} className={`category-pill ${category === item ? "chosen" : ""}`} onClick={() => setCategory(item)}>{item}</button>)}</div></div>
          <div className="form-row warning-row"><div><span className="form-label">Content note</span><span className="form-hint">Optional, if it helps others feel ready.</span></div><button className={`toggle ${warning ? "toggle-on" : ""}`} onClick={() => setWarning(warning ? "" : "Sensitive topic")} aria-label="Toggle content note"><span /></button></div>
          {warning && <input className="warning-input" value={warning} onChange={(event) => setWarning(event.target.value)} maxLength={64} aria-label="Content note text" />}
          <div className="form-row expiry-row"><div><span className="form-label">Your words will stay for</span><span className="form-hint">Then they’re gone. No archive.</span></div><select className="expiry-select" value={lifespan} onChange={(event) => setLifespan(event.target.value)} aria-label="Choose expiration"><option>24 hours</option><option>3 days</option><option>7 days</option><option>14 days</option><option>30 days</option><option>Custom</option></select></div>
          {lifespan === "Custom" && <input type="datetime-local" className="warning-input date-input" value={customDate} onChange={(event) => setCustomDate(event.target.value)} min={new Date().toISOString().slice(0, 16)} aria-label="Custom expiration date and time" />}
          <button className="publish-button" disabled={!content.trim()} onClick={publish}><Send size={16} /> Publish anonymously</button>
          <div className="modal-privacy"><ShieldCheck size={14} /> No account. No identity. Just your words.</div>
        </motion.section>
      </motion.div>}</AnimatePresence>
      <AnimatePresence>{notice && <motion.div className="toast" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }}><Check size={16} />{notice}<button onClick={() => setNotice("")} aria-label="Dismiss message"><X size={15} /></button></motion.div>}</AnimatePresence>
    </main>
  );
}
