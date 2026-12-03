import raw from "./video-intros.md?raw";

/** 介绍里的一块：一段文字，或者一个列表 */
export type IntroBlock = { type: "p"; text: string } | { type: "ul"; items: string[] };

export interface VideoIntro {
  blocks: IntroBlock[];
  /** “建议先看：”后面的文字 */
  prerequisite?: string;
}

/** 两行接起来：中文直接接；前一行末尾和后一行开头都是英文、数字时加个空格 */
function joinLines(lines: string[]) {
  return lines.reduce((text, line) => (/[A-Za-z0-9]$/.test(text) && /^[A-Za-z0-9]/.test(line) ? `${text} ${line}` : text + line), "");
}

/**
 * 读 src/content/video-intros.md（作者改的就是这个文件，写法见文件开头）：
 * `## BV号` 开头的一节是一期；空行分段；“- ”开头的是列表；“建议先看：”单独一行；`<!-- -->` 是备注，不显示。
 */
export function parseVideoIntros(text: string): Map<string, VideoIntro> {
  const intros = new Map<string, VideoIntro>();
  let current: VideoIntro | null = null;
  let paragraph: string[] = [];
  let list: string[] | null = null;

  const flush = () => {
    if (current && paragraph.length) current.blocks.push({ type: "p", text: joinLines(paragraph) });
    if (current && list) current.blocks.push({ type: "ul", items: list });
    paragraph = [];
    list = null;
  };

  for (const rawLine of text.replace(/<!--[\s\S]*?-->/g, "").split("\n")) {
    const line = rawLine.trim();
    const heading = line.match(/^##\s+(BV[0-9A-Za-z]+)/);
    if (heading) {
      flush();
      current = { blocks: [] };
      intros.set(heading[1], current);
      continue;
    }
    if (line.startsWith("#")) {
      // 别的标题（文件开头的说明）：不属于哪一期
      flush();
      current = null;
      continue;
    }
    if (!current) continue;
    if (!line) {
      flush();
    } else if (line.startsWith("建议先看：")) {
      flush();
      current.prerequisite = line.slice("建议先看：".length).trim();
    } else if (line.startsWith("- ")) {
      if (paragraph.length) {
        current.blocks.push({ type: "p", text: joinLines(paragraph) });
        paragraph = [];
      }
      list = [...(list ?? []), line.slice(2).trim()];
    } else {
      if (list) flush();
      paragraph.push(line);
    }
  }
  flush();
  return intros;
}

export const videoIntros = parseVideoIntros(raw);
