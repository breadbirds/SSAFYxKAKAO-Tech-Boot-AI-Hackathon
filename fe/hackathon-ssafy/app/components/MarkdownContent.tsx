'use client';

import { Fragment, type ReactNode } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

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
  a(props) {
    const { node, children, ...anchorProps } = props;
    void node;

    return (
      <a {...anchorProps}>
        {renderBreakableChildren(children)}
      </a>
    );
  },
};

export function MarkdownContent({ content }: { content: string }) {
  return (
    <div className="markdown-content">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
