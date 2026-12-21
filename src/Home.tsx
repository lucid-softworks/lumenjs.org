import * as stylex from "@stylexjs/stylex";
import { useState } from "react";
import {
  ArrowUpRight,
  BookOpen,
  ChevronRight,
  Cpu,
  Terminal,
  Layers,
  Menu,
  Moon,
  Sun,
  Globe,
  X,
} from "lucide-react";
import { Examples, Install } from "./Samples";
const repo = "https://github.com/lucid-softworks/lumen";
const links = [
  ["Docs", "/docs"],
  ["Blog", "/blog"],
  ["Examples", "/#examples"],
  ["Playground", "https://lucid-softworks.github.io/lumen/"],
  ["Releases", repo + "/releases"],
];
const features = [
  {
    icon: Cpu,
    name: "Native JIT",
    text: "Compile JavaScript to native machine code on x86-64 and ARM64.",
  },
  {
    icon: Layers,
    name: "Execution tiers",
    text: "Switch between the interpreter, bytecode VM and JIT with a single flag.",
  },
  {
    icon: Globe,
    name: "Built-in web APIs",
    text: "Use familiar APIs like fetch, URL and Response directly in your scripts.",
  },
];
export function Theme() {
  function toggleTheme() {
    const root = document.documentElement;
    const dark = root.dataset.theme
      ? root.dataset.theme === "dark"
      : window.matchMedia("(prefers-color-scheme: dark)").matches;
    const theme = dark ? "light" : "dark";
    root.dataset.theme = theme;
    try {
      localStorage.setItem("theme", theme);
    } catch {
      // Keep the new theme for this page if persistence is unavailable.
    }
  }
  return (
    <button {...stylex.props(s.icon)} onClick={toggleTheme}>
      <span {...stylex.props(s.sun)}>
        <Sun aria-hidden="true" size={20} />
        <span {...stylex.props(s.srOnly)}>Use light theme</span>
      </span>
      <span {...stylex.props(s.moon)}>
        <Moon aria-hidden="true" size={20} />
        <span {...stylex.props(s.srOnly)}>Use dark theme</span>
      </span>
    </button>
  );
}
export function Logo() {
  return (
    <a href="/" {...stylex.props(s.logo)}>
      <img width="36" height="36" alt="" src="/sun.svg" />
      Lumen
    </a>
  );
}
export function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header
      {...stylex.props(s.header)}
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      <div {...stylex.props(s.wrap, s.bar)}>
        <Logo />
        <nav id="links" {...stylex.props(s.nav, open && s.visible)}>
          {links.map(([name, url]) => (
            <a key={name} href={url} onClick={() => setOpen(false)} {...stylex.props(s.link)}>
              {name}
              {name === "Playground" && <ArrowUpRight size={14} />}
            </a>
          ))}
        </nav>
        <div {...stylex.props(s.row)}>
          <a {...stylex.props(s.icon)} href={repo} aria-label="Lumen on GitHub">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 .5a12 12 0 0 0-3.8 23.38c.6.11.82-.26.82-.58v-2.24c-3.34.73-4.04-1.42-4.04-1.42-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.09-.73.09-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.84 2.81 1.31 3.49 1 .1-.78.42-1.31.76-1.61-2.66-.3-5.46-1.33-5.46-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.17 0 0 1.01-.32 3.3 1.23a11.47 11.47 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.65.24 2.87.12 3.17.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.62-5.48 5.92.43.38.81 1.11.81 2.23v3.3c0 .32.22.7.83.58A12 12 0 0 0 12 .5Z" />
            </svg>
          </a>
          <span {...stylex.props(s.divider)} />
          <Theme />
          <button
            {...stylex.props(s.icon, s.menu)}
            aria-label="Toggle navigation"
            aria-controls="links"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
export function Home() {
  return (
    <>
      <Header />
      <main>
        <section {...stylex.props(s.hero)}>
          <div {...stylex.props(s.scene)}>
            <div {...stylex.props(s.art)} />
          </div>
          <div {...stylex.props(s.wrap, s.intro)}>
            <a href={repo + "/releases/tag/nightly"} {...stylex.props(s.badge)}>
              <span {...stylex.props(s.dot)} /> Nightly releases <ChevronRight size={14} />
            </a>
            <h1 {...stylex.props(s.title)}>
              JavaScript engine
              <br />
              &amp; runtime in <span {...stylex.props(s.accent)}>Rust.</span>
            </h1>
            <p {...stylex.props(s.desc)}>
              Lumen is an open-source JavaScript engine and runtime built from scratch in Rust, with
              a native JIT and a standalone CLI.
            </p>
            <Install />
            <div {...stylex.props(s.actions)}>
              <a href="/docs/quickstart" {...stylex.props(s.btn, s.primary)}>
                <Terminal size={18} />
                Quickstart
              </a>
              <a {...stylex.props(s.btn)} href="/docs">
                <BookOpen size={18} />
                Read the docs
              </a>
            </div>
          </div>
        </section>
        <section aria-label="Features" {...stylex.props(s.band)}>
          <div {...stylex.props(s.wrap, s.features)}>
            {features.map(({ icon: Icon, name, text }, i) => (
              <article key={name} {...stylex.props(s.feature, i > 0 && s.next)}>
                <h2 {...stylex.props(s.heading)}>
                  <Icon size={24} strokeWidth={1.9} {...stylex.props(s.accent)} />
                  {name}
                </h2>
                <p {...stylex.props(s.copy)}>{text}</p>
              </article>
            ))}
          </div>
        </section>
        <Examples />
      </main>
      <footer {...stylex.props(s.wrap, s.bar)}>
        <Logo />
        <a href={repo}>GitHub ↗</a>
      </footer>
    </>
  );
}
const wide = "@media (min-width: 800px)";
const s = stylex.create({
  wrap: { width: "min(86%, 1200px)", marginInline: "auto" },
  header: {
    position: "relative",
    zIndex: 2,
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: "var(--border)",
  },
  bar: {
    height: { default: 68, [wide]: 80 },
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    fontSize: 15,
    fontWeight: 540,
  },
  logo: {
    display: "flex",
    gap: 10,
    alignItems: "center",
    fontSize: 27,
    letterSpacing: "-.06em",
    fontWeight: 730,
  },
  row: { display: "flex", alignItems: "center" },
  sun: { display: "var(--show-sun)", lineHeight: 0 },
  moon: { display: "var(--show-moon)", lineHeight: 0 },
  srOnly: { position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" },
  icon: { display: "grid", placeItems: "center", width: 44, height: 44 },
  divider: { height: 20, width: 1, backgroundColor: "var(--border)", marginInline: 6 },
  menu: { display: { default: "grid", [wide]: "none" } },
  nav: {
    display: { default: "none", [wide]: "flex" },
    gap: { default: 4, [wide]: "3vw" },
    position: { default: "absolute", [wide]: "static" },
    top: "100%",
    left: 0,
    right: 0,
    padding: { default: "16px 7%", [wide]: 0 },
    backgroundColor: "var(--bg)",
    boxShadow: { default: "0 8px 12px #0001", [wide]: "none" },
  },
  visible: { display: { default: "grid", [wide]: "flex" } },
  link: { display: "flex", gap: 4, alignItems: "center", minHeight: 44 },
  hero: {
    position: "relative",
    display: "flex",
    flexDirection: "column-reverse",
    isolation: "isolate",
  },
  scene: {
    position: { default: "relative", [wide]: "absolute" },
    inset: 0,
    zIndex: -1,
    overflow: "hidden",
    containerType: "size",
    maskImage: {
      default: "linear-gradient(transparent,black 28%)",
      [wide]: "linear-gradient(83deg,transparent 45%,#0001 51%,black 65%)",
    },
    height: { default: "70vw", [wide]: "auto" },
    marginTop: { default: "-8vw", [wide]: 0 },
  },
  art: {
    position: "absolute",
    right: { default: "0", [wide]: "min(0px, 16vw - 48cqh)" },
    bottom: 0,
    width: { default: "137%", [wide]: "max(78vw,184.62cqh)" },
    backgroundImage: "var(--art)",
    backgroundSize: "100% 100%",
    height: "100%",
    imageRendering: "pixelated",

    maskImage: "linear-gradient(transparent,black 23%)",
  },
  intro: { paddingBlock: { default: "48px 0", [wide]: "clamp(48px,5vw,80px)" } },
  badge: {
    display: "inline-flex",
    alignItems: "center",
    gap: 9,
    fontSize: 13,
    fontWeight: 560,
    padding: "5px 10px 5px 13px",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "color-mix(in srgb,var(--accent) 24%,transparent)",
    backgroundColor: "var(--soft)",
    borderRadius: 32,
  },
  dot: { width: 7, height: 7, borderRadius: "50%", backgroundColor: "#fa601c" },
  title: {
    fontSize: { default: "clamp(1.85rem,9.45vw,4rem)", [wide]: "min(5.15vw, 74px)" },
    fontWeight: 660,
    letterSpacing: "-.064em",
    lineHeight: 1.065,
    marginBlock: "24px 22px",
  },
  accent: { color: "var(--accent)" },
  desc: {
    fontSize: { default: 17, [wide]: "clamp(17px,1.36vw,20px)" },
    maxWidth: { default: 520, [wide]: "min(39vw,530px)" },
    color: "var(--muted)",
    lineHeight: 1.65,
    letterSpacing: "-.015em",
  },
  actions: { display: "flex", flexWrap: "wrap", gap: 12, marginTop: 18 },
  btn: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    fontWeight: 590,
    fontSize: { default: 14, [wide]: 16 },
    letterSpacing: "-.02em",
    paddingInline: { default: 14, [wide]: 22 },
    height: 52,
    borderRadius: 9,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--border)",
    backgroundColor: "var(--paper)",
    boxShadow: "0 2px 2px #2010000a",
  },
  primary: {
    backgroundColor: { default: "var(--button)", ":hover": "var(--accent)" },
    borderColor: "transparent",
    color: { default: "var(--label)", ":hover": "var(--label)" },
  },
  band: {
    borderBlockWidth: 1,
    borderBlockStyle: "solid",
    borderBlockColor: "var(--border)",
    backgroundColor: "var(--paper)",
  },
  features: {
    display: "grid",
    gridTemplateColumns: { default: "1fr", [wide]: "repeat(3,1fr)" },
    paddingBlock: { default: 36, [wide]: 54 },
    gap: { default: 32, [wide]: 0 },
  },
  feature: { paddingRight: { default: 0, [wide]: "min(2vw,32px)" } },
  next: {
    borderLeftWidth: { default: 0, [wide]: 1 },
    borderLeftStyle: "solid",
    borderLeftColor: "var(--border)",
    paddingLeft: { default: 0, [wide]: "min(3vw,48px)" },
  },
  heading: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    fontWeight: 640,
    fontSize: "clamp(17px,1.65vw,20px)",
    letterSpacing: "-.035em",
  },
  copy: { color: "var(--muted)", lineHeight: 1.65, marginTop: 10, letterSpacing: "-.01em" },
});
