/** Pedaço de texto de uma linha. */
export type Inline =
  | { kind: "text" | "bold" | "code"; text: string }
  | { kind: "link"; text: string; url: string }
  | { kind: "image"; text: string; url: string };

export interface ListItem {
  content: Inline[];
  /** `null` quando não é uma caixa de marcar. */
  checked: boolean | null;
  children: List | null;
}

export interface List {
  kind: "list";
  ordered: boolean;
  items: ListItem[];
}

export type Block =
  | { kind: "paragraph"; lines: Inline[][] }
  | { kind: "heading"; content: Inline[] }
  | { kind: "code"; text: string }
  | List;

const INLINE =
  /`([^`]+)`|\*\*(.+?)\*\*|!\[([^\]]*)\]\(([^\s)]+)\)|\[([^\]]+)\]\((https:\/\/[^\s)]+)\)|(https:\/\/[^\s<>()]+[^\s<>().,;:!?])/g;

export function parseInline(text: string): Inline[] {
  const parts: Inline[] = [];
  let end = 0;
  for (const match of text.matchAll(INLINE)) {
    if (match.index > end)
      parts.push({ kind: "text", text: text.slice(end, match.index) });
    end = match.index + match[0].length;

    const [, code, bold, alt, image, label, link, url] = match;
    if (code) parts.push({ kind: "code", text: code });
    else if (bold) parts.push({ kind: "bold", text: bold });
    else if (image) parts.push({ kind: "image", text: alt, url: image });
    else if (link) parts.push({ kind: "link", text: label, url: link });
    else parts.push({ kind: "link", text: url, url });
  }
  if (end < text.length) parts.push({ kind: "text", text: text.slice(end) });
  return parts;
}

const LIST_LINE = /^(\s*)([-*]|\d+[.)])\s+(?:\[([ xX])\]\s+)?(.*)$/;
const FENCE = /^\s*```/;
const HEADING = /^#{1,6}\s+(.+)$/;

/** Lê os itens a partir de `start`. Mais recuo cria uma lista dentro do item. */
function parseList(lines: string[], start: number): [List, number] {
  const [, indent, marker] = LIST_LINE.exec(lines[start]) ?? ["", "", "-"];
  const list: List = {
    kind: "list",
    ordered: /\d/.test(marker),
    items: [],
  };

  let index = start;
  while (index < lines.length) {
    const match = LIST_LINE.exec(lines[index]);
    if (!match || match[1].length < indent.length) break;
    const last = list.items.at(-1);
    if (match[1].length > indent.length && last) {
      const [children, next] = parseList(lines, index);
      if (last.children) last.children.items.push(...children.items);
      else last.children = children;
      index = next;
      continue;
    }
    list.items.push({
      content: parseInline(match[4]),
      checked: match[3] === undefined ? null : match[3] !== " ",
      children: null,
    });
    index += 1;
  }
  return [list, index];
}

/**
 * Lê a parte do Markdown que a descrição aceita (TAR-15). O resultado são
 * dados, nunca HTML, então nada do que a pessoa escreve vira código na página.
 */
export function parseMarkdown(source: string): Block[] {
  const lines = source.replace(/\r\n?/g, "\n").split("\n");
  const blocks: Block[] = [];
  let paragraph: Inline[][] = [];
  const closeParagraph = () => {
    if (paragraph.length) blocks.push({ kind: "paragraph", lines: paragraph });
    paragraph = [];
  };

  let index = 0;
  while (index < lines.length) {
    const line = lines[index];
    const heading = HEADING.exec(line);
    if (FENCE.test(line)) {
      closeParagraph();
      const close = lines.findIndex((item, at) => at > index && FENCE.test(item));
      const end = close < 0 ? lines.length : close;
      blocks.push({
        kind: "code",
        text: lines.slice(index + 1, end).join("\n"),
      });
      index = end + 1;
    } else if (heading) {
      closeParagraph();
      blocks.push({ kind: "heading", content: parseInline(heading[1]) });
      index += 1;
    } else if (LIST_LINE.test(line)) {
      closeParagraph();
      const [list, next] = parseList(lines, index);
      blocks.push(list);
      index = next;
    } else {
      if (line.trim()) paragraph.push(parseInline(line));
      else closeParagraph();
      index += 1;
    }
  }
  closeParagraph();
  return blocks;
}
