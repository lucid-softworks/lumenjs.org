import { Children, isValidElement } from "react";
import Markdown from "react-markdown";
import * as stylex from "@stylexjs/stylex";
import { Snippet } from "../Samples";
import { anchor } from "../headings";
import { s } from "./styles";
export function Prose({ text }: { text: string }) {
  return (
    <div className="prose">
      <Markdown
        components={{
          h2: ({ children }) => (
            <h2 id={anchor(String(children))}>
              <a href={"#" + anchor(String(children))}>{children}</a>
            </h2>
          ),
          pre: ({ children }) => {
            const child = Children.only(children);
            if (!isValidElement<{ className: string; children: string }>(child))
              return <pre>{children}</pre>;
            const lang = child.props.className?.replace("language-", "");
            const language =
              lang === "bash" || lang === "rust" || lang === "powershell" ? lang : "javascript";
            return (
              <div {...stylex.props(s.block)}>
                <Snippet language={language} code={child.props.children.replace(/\n$/, "")} />
              </div>
            );
          },
        }}
      >
        {text}
      </Markdown>
    </div>
  );
}
