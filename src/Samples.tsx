import * as stylex from "@stylexjs/stylex";
import { useState, useEffect } from "react";
import { Copy, Check, ArrowUpRight } from "lucide-react";
import hljs from "highlight.js/lib/core";
import javascript from "highlight.js/lib/languages/javascript";
import bash from "highlight.js/lib/languages/bash";
import powershell from "highlight.js/lib/languages/powershell";
import rust from "highlight.js/lib/languages/rust";

hljs.registerLanguage("javascript", javascript);
hljs.registerLanguage("bash", bash);
hljs.registerLanguage("powershell", powershell);
hljs.registerLanguage("rust", rust);

const samples = [
  [
    "HTTP server",
    `Lumen.serve((request) => {
  const url = new URL(request.url);
  return new Response(\`Hello from \${url.pathname}!\`);
}, { hostname: "127.0.0.1", port: 3847 });`,
  ],
  [
    "Read a file",
    `import { readFileSync } from "node:fs";

const source = readFileSync("example.mjs", "utf8");
console.log(source);`,
  ],
  [
    "Timers",
    `console.log("Starting");
setTimeout(() => console.log("Timer fired"), 100);
queueMicrotask(() => console.log("Microtask ran"));`,
  ],
];
export function Snippet({
  code,
  language = "javascript",
}: {
  code: string;
  language?: "javascript" | "bash" | "powershell" | "rust";
}) {
  const [status, setStatus] = useState("");
  useEffect(() => {
    if (status) {
      const timer = setTimeout(() => setStatus(""), 2500);
      return () => clearTimeout(timer);
    }
  }, [status]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setStatus("Copied");
    } catch {
      setStatus("Select the code to copy it manually");
    }
  }
  return (
    <div {...stylex.props(s.code, language !== "javascript" && s.command)}>
      <button {...stylex.props(s.icon)} aria-label="Copy code" onClick={copy}>
        {status === "Copied" ? <Check size={18} /> : <Copy size={18} />}
      </button>
      <pre {...stylex.props(s.pre)}>
        <code dangerouslySetInnerHTML={{ __html: hljs.highlight(code, { language }).value }} />
      </pre>
      <span role="status">{status}</span>
    </div>
  );
}
export function Examples() {
  const [selected, select] = useState(0);
  return (
    <section id="examples" {...stylex.props(s.section)}>
      <div>
        <h2 {...stylex.props(s.title)}>Lumen in action</h2>
        <p {...stylex.props(s.p)}>
          Save the example as <code>example.mjs</code> and run it with{" "}
          <code>lumen example.mjs</code>.
          {selected === 0 && (
            <>
              {" "}
              Then open{" "}
              <a
                {...stylex.props(s.local)}
                href="http://127.0.0.1:3847/hello"
                target="_blank"
                rel="noreferrer"
              >
                127.0.0.1:3847/hello
              </a>{" "}
              in your browser.
            </>
          )}{" "}
        </p>
        <a
          {...stylex.props(s.link)}
          href="https://github.com/lucid-softworks/lumen/tree/main/examples"
        >
          More examples <ArrowUpRight size={16} />
        </a>
      </div>
      <div {...stylex.props(s.panel)}>
        <div {...stylex.props(s.row)}>
          {samples.map(([name], i) => (
            <button
              key={name}
              aria-pressed={selected === i}
              {...stylex.props(s.tab, i === selected && s.selected)}
              onClick={() => select(i)}
            >
              {name}
            </button>
          ))}
        </div>
        <Snippet key={selected} code={samples[selected][1]} />
      </div>
    </section>
  );
}
export function Install() {
  const [windows, setWindows] = useState(false);
  useEffect(() => {
    setWindows(navigator.userAgent.includes("Windows"));
  }, []);
  const script = "/install.sh";
  return (
    <section id="install" aria-label="Install Lumen" {...stylex.props(s.install)}>
      <div {...stylex.props(s.panel)}>
        {windows ? (
          <Snippet
            key="win"
            language="powershell"
            code={".\\lumen-x86_64-pc-windows-msvc.exe file.js"}
          />
        ) : (
          <Snippet
            key="unix"
            language="bash"
            code={`curl -fsSL https://lumenjs.org${script} | bash`}
          />
        )}
      </div>
      <div {...stylex.props(s.controls)}>
        <div {...stylex.props(s.platforms)}>
          {["macOS & Linux", "Windows"].map((os, i) => (
            <button
              key={os}
              aria-pressed={windows === !!i}
              {...stylex.props(s.platform, windows === !!i && s.active)}
              onClick={() => setWindows(!!i)}
            >
              {os}
            </button>
          ))}
        </div>
        <a
          {...stylex.props(s.link)}
          href={
            windows
              ? "https://github.com/lucid-softworks/lumen/releases/download/nightly/lumen-x86_64-pc-windows-msvc.exe"
              : script
          }
        >
          {windows ? "Download engine (.exe)" : "View install script"} <ArrowUpRight size={14} />
        </a>
      </div>
      {windows && (
        <p {...stylex.props(s.hint)}>
          Windows x64 includes the standalone engine only. Run the command in PowerShell alongside
          the downloaded engine and <code>file.js</code>.
        </p>
      )}
    </section>
  );
}
const s = stylex.create({
  install: {
    marginTop: 24,
    maxWidth: { default: 490, "@media (min-width: 800px)": "min(490px,46vw)" },
  },
  controls: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    fontSize: 13,
    color: "var(--muted)",
    columnGap: 12,
    marginTop: 4,
  },
  platforms: { display: "flex", gap: 16 },
  platform: { minHeight: 44, fontWeight: 520 },
  active: {
    color: "var(--ink)",
    fontWeight: 650,
    textDecoration: "underline",
    textDecorationColor: "var(--accent)",
    textUnderlineOffset: 6,
    textDecorationThickness: 2,
  },
  hint: { color: "var(--muted)", fontSize: 14 },
  local: { textDecoration: "underline" },
  section: {
    display: "grid",
    width: "min(86%,1200px)",
    marginInline: "auto",
    gap: 36,
    gridTemplateColumns: { default: "100%", "@media (min-width: 850px)": "35% minmax(0,1fr)" },
    paddingBlock: "clamp(56px,7vw,100px)",
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: "var(--border)",
  },
  title: {
    letterSpacing: "-.05em",
    fontSize: "clamp(30px,3vw,42px)",
    fontWeight: 640,
    lineHeight: 1.2,
    marginBottom: 18,
  },
  panel: {
    backgroundColor: "var(--paper)",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--border)",
    borderRadius: 12,
    overflow: "hidden",
  },
  row: {
    display: "flex",
    flexWrap: "wrap",
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: "var(--border)",
  },
  tab: {
    fontSize: 14,
    fontWeight: 550,
    padding: "12px clamp(8px,1vw,18px)",
    borderBottomWidth: 2,
    borderBottomStyle: "solid",
    borderBottomColor: "transparent",
  },
  selected: { borderBottomColor: "var(--accent)", backgroundColor: "var(--soft)" },
  p: { maxWidth: 340, color: "var(--muted)", marginBlock: 16, overflowWrap: "anywhere" },
  link: { display: "inline-flex", alignItems: "center", gap: 4, minHeight: 44, fontWeight: 570 },
  icon: { position: "absolute", right: 5, top: 8, width: 44, height: 44 },
  command: {
    fontSize: { default: 13, "@media (min-width: 1050px)": 14 },
    letterSpacing: "-.025em",
    padding: "16px 48px 16px 14px",
  },
  code: {
    position: "relative",
    backgroundColor: "var(--paper)",
    padding: "20px 50px 20px 16px",
    fontSize: 14,
  },
  pre: { whiteSpace: "pre-wrap", overflowWrap: "anywhere", lineHeight: 1.8 },
});
