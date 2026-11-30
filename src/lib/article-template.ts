// This file was added in a fork of increments/qiita-cli (custom/template
// branch) to support article templates for the `new` command.
// It is not part of the official Qiita CLI.

import matter from "gray-matter";
import fs from "node:fs/promises";
import path from "node:path";

export const TEMPLATES_DIRNAME = "templates";
export const DEFAULT_TEMPLATE_NAME = "default";

export type ArticleTemplate = {
  path: string;
  data: Record<string, unknown>;
  content: string;
};

export class ArticleTemplateError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ArticleTemplateError";
  }
}

export const getTemplatePath = (rootDir: string, name: string) =>
  path.join(rootDir, TEMPLATES_DIRNAME, `${name}.md`);

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" &&
  value !== null &&
  Object.getPrototypeOf(value) === Object.prototype;

/**
 * Loads `<rootDir>/templates/<name>.md`.
 * - `required: true`: throws when the file does not exist.
 * - `required: false`: returns null when the file does not exist.
 * Throws when the frontmatter cannot be parsed.
 */
export const loadArticleTemplate = async ({
  rootDir,
  name,
  required,
}: {
  rootDir: string;
  name: string;
  required: boolean;
}): Promise<ArticleTemplate | null> => {
  const templatePath = getTemplatePath(rootDir, name);

  let text: string;
  try {
    text = await fs.readFile(templatePath, { encoding: "utf8" });
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") {
      if (!required) return null;
      throw new ArticleTemplateError(`template not found: ${templatePath}`);
    }
    throw err;
  }

  let parsed: { data: unknown; content: string };
  try {
    // Passing options disables gray-matter's cache, so results are not shared.
    parsed = matter(text, {});
  } catch (err) {
    throw new ArticleTemplateError(
      `failed to parse the frontmatter of the template: ${templatePath}\n${
        (err as Error).message
      }`,
    );
  }
  if (!isPlainObject(parsed.data)) {
    throw new ArticleTemplateError(
      `the frontmatter of the template must be a mapping: ${templatePath}`,
    );
  }

  return { path: templatePath, data: parsed.data, content: parsed.content };
};

/** Formats the local date as `YYYY-MM-DD`. */
export const formatLocalDate = (date: Date) => {
  const yyyy = date.getFullYear().toString().padStart(4, "0");
  const mm = (date.getMonth() + 1).toString().padStart(2, "0");
  const dd = date.getDate().toString().padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

const replaceVariables = (text: string, date: string) =>
  text.replace(/\{\{date\}\}/g, date);

const replaceVariablesDeep = (value: unknown, date: string): unknown => {
  if (typeof value === "string") return replaceVariables(value, date);
  if (Array.isArray(value)) {
    return value.map((v) => replaceVariablesDeep(v, date));
  }
  if (isPlainObject(value)) {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, replaceVariablesDeep(v, date)]),
    );
  }
  return value;
};

/**
 * Builds the content of a new article file from the official default file
 * content and a template.
 * - Keys in the template frontmatter override the official defaults.
 * - `id` and `updated_at` always keep the official defaults.
 * - The body is the template body.
 * - `{{date}}` is replaced with `date` in the frontmatter values and the body.
 */
export const applyArticleTemplate = (
  defaultFileContent: string,
  template: ArticleTemplate,
  date: string,
): string => {
  const defaults = matter(defaultFileContent, {}).data;
  const templateData = replaceVariablesDeep(template.data, date) as Record<
    string,
    unknown
  >;

  return matter.stringify(replaceVariables(template.content, date), {
    ...defaults,
    ...templateData,
    updated_at: defaults.updated_at,
    id: defaults.id,
  });
};
