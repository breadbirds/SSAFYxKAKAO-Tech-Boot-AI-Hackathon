'use client';

import { Fragment, type CSSProperties, type ReactNode } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

const wrapStyle: CSSProperties = {
  minWidth: 0,
  maxWidth: "100%",
  overflowWrap: "anywhere",
  wordBreak: "break-word",
  whiteSpace: "normal",
};

const linkStyle: CSSProperties = {
  ...wrapStyle,
  wordBreak: "break-all",
};

function renderBreakableText(value: ReactNode): ReactNode {
  if (typeof value !== "string") return value;

  return value.split(/(https?:\/\/|\/|\.|\?|&|=|-|_)/g).map((part, index) => (
    <span key={`${part}-${index}`}>
      {index > 0 && <wbr />}
      {part}
    </span>
  ));
}

function renderBreakableChildren(children: ReactNode): ReactNode {
  if (Array.isArray(children)) {
    return children.map((child, index) => (
      <Fragment key={index}>
        {renderBreakableChildren(child)}
      </Fragment>
    ));
  }

  return renderBreakableText(children);
}

const components: Components = {
  pre(props) {
    const { node, ...rest } = props;
    void node;
    return <pre {...rest} style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }} />;
  },
  p(props) {
    const { node, style, ...paragraphProps } = props;
    void node;

    return <p {...paragraphProps} style={{ ...wrapStyle, ...style }} />;
  },
  a(props) {
    const { node, children, style, ...anchorProps } = props;
    void node;

    return (
      <a {...anchorProps} style={{ ...linkStyle, ...style }}>
        {renderBreakableChildren(children)}
      </a>
    );
  },
};

export function MarkdownContent({ content }: { content: string }) {
  return (
    <div className="markdown-content" style={wrapStyle}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
