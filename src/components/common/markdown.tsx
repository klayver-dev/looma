"use client";

import { Fragment, useMemo } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { useImage } from "@/hooks/files/use-image";
import { cn } from "@/lib/utils";
import {
  parseMarkdown,
  type Block,
  type Inline,
  type List,
} from "@/utils/markdown";

/** Só abre imagem guardada na própria API, nunca de outro site. */
const OWN_FILE = /^(?:https?:\/\/[^/]+)?\/v1\/files\/([\w-]+)$/;

/** Mostra a descrição formatada (TAR-15). */
export function Markdown({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const blocks = useMemo(() => parseMarkdown(text), [text]);
  return (
    <div className={cn("flex flex-col gap-3 wrap-anywhere", className)}>
      {blocks.map((block, index) => (
        <MarkdownBlock key={index} block={block} />
      ))}
    </div>
  );
}

function MarkdownBlock({ block }: { block: Block }) {
  switch (block.kind) {
    case "heading":
      return (
        <p role="heading" aria-level={4} className="text-[15px] font-semibold">
          <InlineText parts={block.content} />
        </p>
      );
    case "code":
      return (
        <pre className="overflow-x-auto rounded-[10px] bg-panel-2 px-[13px] py-[11px] font-mono text-[13px] leading-normal wrap-normal">
          <code>{block.text}</code>
        </pre>
      );
    case "list":
      return <MarkdownList list={block} />;
    case "paragraph":
      return (
        <p>
          {block.lines.map((line, index) => (
            <Fragment key={index}>
              {index > 0 && <br />}
              <InlineText parts={line} />
            </Fragment>
          ))}
        </p>
      );
  }
}

function MarkdownList({ list }: { list: List }) {
  const Tag = list.ordered ? "ol" : "ul";
  return (
    <Tag
      className={cn(
        "flex flex-col gap-1 pl-5",
        list.ordered ? "list-decimal" : "list-disc",
      )}
    >
      {list.items.map(({ content, checked, children }, index) => (
        <li
          key={index}
          className={checked === null ? undefined : "-ml-5 list-none"}
        >
          {checked === null ? (
            <InlineText parts={content} />
          ) : (
            <label className="flex items-start gap-2">
              <input
                type="checkbox"
                checked={checked}
                disabled
                className="mt-[3px] size-3.5 shrink-0 accent-brand"
              />
              <span>
                <InlineText parts={content} />
              </span>
            </label>
          )}
          {children && (
            <div className={checked === null ? "mt-1" : "mt-1 ml-5"}>
              <MarkdownList list={children} />
            </div>
          )}
        </li>
      ))}
    </Tag>
  );
}

function InlineText({ parts }: { parts: Inline[] }) {
  return parts.map((part, index) => {
    switch (part.kind) {
      case "text":
        return <Fragment key={index}>{part.text}</Fragment>;
      case "bold":
        return (
          <strong key={index} className="font-semibold">
            {part.text}
          </strong>
        );
      case "code":
        return (
          <code
            key={index}
            className="rounded-[5px] bg-panel-2 px-1.5 py-px font-mono text-[13px]"
          >
            {part.text}
          </code>
        );
      case "link":
        return (
          <ExternalLink key={index} href={part.url}>
            {part.text}
          </ExternalLink>
        );
      case "image": {
        const id = OWN_FILE.exec(part.url)?.[1];
        return id ? (
          <StoredImage key={index} id={id} alt={part.text} />
        ) : (
          <Fragment key={index}>{part.text}</Fragment>
        );
      }
    }
  });
}

/** Link que abre em outra aba. */
export function ExternalLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-blue wrap-anywhere underline-offset-2 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-brand-light"
    >
      {children}
    </a>
  );
}

function StoredImage({ id, alt }: { id: string; alt: string }) {
  const { data: url, isError } = useImage(id);
  if (isError)
    return <span className="text-ink-soft">A imagem não abriu.</span>;
  if (!url) return <Skeleton className="my-1 block h-40 rounded-[10px]" />;
  return (
    // A imagem chega pela API com sessão, então não passa pelo otimizador.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt={alt || "Imagem da descrição"}
      className="my-1 block max-h-[480px] max-w-full rounded-[10px] border border-line object-contain"
    />
  );
}
