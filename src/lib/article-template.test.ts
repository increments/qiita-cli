// This file was added in a fork of increments/qiita-cli (custom/template
// branch). It is not part of the official Qiita CLI.

import matter from "gray-matter";
import fs from "node:fs/promises";
import path from "node:path";
import {
  ArticleTemplate,
  ArticleTemplateError,
  applyArticleTemplate,
  formatLocalDate,
  loadArticleTemplate,
} from "./article-template";

jest.mock("node:fs/promises");

const mockFs = fs as jest.Mocked<typeof fs>;

afterEach(() => {
  jest.resetAllMocks();
});

const enoent = () =>
  Object.assign(new Error("ENOENT: no such file or directory"), {
    code: "ENOENT",
  });

describe("loadArticleTemplate()", () => {
  const rootDir = "data_root_dir";
  const templatePath = path.join(rootDir, "templates", "blog.md");

  it("reads templates/<name>.md under the root dir", async () => {
    mockFs.readFile.mockResolvedValueOnce(
      "---\ntitle: T\ntags:\n  - a\n---\n# Heading\n",
    );

    const template = await loadArticleTemplate({
      rootDir,
      name: "blog",
      required: true,
    });

    expect(mockFs.readFile.mock.calls[0][0]).toBe(templatePath);
    expect(template).toEqual({
      path: templatePath,
      data: { title: "T", tags: ["a"] },
      content: "# Heading\n",
    });
  });

  it("accepts a template without frontmatter", async () => {
    mockFs.readFile.mockResolvedValueOnce("# Only body\n");

    const template = await loadArticleTemplate({
      rootDir,
      name: "blog",
      required: true,
    });

    expect(template?.data).toEqual({});
    expect(template?.content).toBe("# Only body\n");
  });

  describe("when the file does not exist", () => {
    it("throws with the searched path if required", async () => {
      mockFs.readFile.mockRejectedValueOnce(enoent());

      const subject = loadArticleTemplate({
        rootDir,
        name: "blog",
        required: true,
      });

      await expect(subject).rejects.toThrow(ArticleTemplateError);
      mockFs.readFile.mockRejectedValueOnce(enoent());
      await expect(
        loadArticleTemplate({ rootDir, name: "blog", required: true }),
      ).rejects.toThrow(templatePath);
    });

    it("returns null if not required", async () => {
      mockFs.readFile.mockRejectedValueOnce(enoent());

      const template = await loadArticleTemplate({
        rootDir,
        name: "blog",
        required: false,
      });

      expect(template).toBeNull();
    });
  });

  it("rethrows errors other than ENOENT", async () => {
    mockFs.readFile.mockRejectedValueOnce(
      Object.assign(new Error("EACCES"), { code: "EACCES" }),
    );

    await expect(
      loadArticleTemplate({ rootDir, name: "blog", required: false }),
    ).rejects.toThrow("EACCES");
  });

  describe("when the frontmatter is broken", () => {
    it.each([
      ["invalid YAML", "---\ntitle: [broken\n---\nbody\n"],
      ["not a mapping", "---\n- a\n- b\n---\nbody\n"],
    ])("throws with the path (%s)", async (_, text) => {
      mockFs.readFile.mockResolvedValueOnce(text);

      const subject = loadArticleTemplate({
        rootDir,
        name: "blog",
        required: false,
      });

      await expect(subject).rejects.toThrow(ArticleTemplateError);
      mockFs.readFile.mockResolvedValueOnce(text);
      await expect(
        loadArticleTemplate({ rootDir, name: "blog", required: false }),
      ).rejects.toThrow(templatePath);
    });
  });
});

describe("formatLocalDate()", () => {
  it("formats the local date as YYYY-MM-DD", () => {
    expect(formatLocalDate(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
    expect(formatLocalDate(new Date(2026, 11, 31, 0, 0))).toBe("2026-12-31");
  });
});

describe("applyArticleTemplate()", () => {
  const defaultFileContent = `---
title: basename
tags:
  - ''
private: false
updated_at: ''
id: null
organization_url_name: null
slide: false
ignorePublish: false
posting_campaign_uuid: null
agreed_posting_campaign_term: false
---
# new article body
`;
  const date = "2026-11-30";

  const template = (
    data: Record<string, unknown>,
    content = "# Template body\n",
  ): ArticleTemplate => ({ path: "templates/t.md", data, content });

  it("overrides only the keys written in the template", () => {
    const result = matter(
      applyArticleTemplate(
        defaultFileContent,
        template({ tags: ["qiita", "cli"], ignorePublish: true }),
        date,
      ),
    );

    expect(result.data).toEqual({
      title: "basename",
      tags: ["qiita", "cli"],
      private: false,
      updated_at: "",
      id: null,
      organization_url_name: null,
      slide: false,
      ignorePublish: true,
      posting_campaign_uuid: null,
      agreed_posting_campaign_term: false,
    });
  });

  it("uses the template title if given", () => {
    const result = matter(
      applyArticleTemplate(
        defaultFileContent,
        template({ title: "Template title" }),
        date,
      ),
    );

    expect(result.data.title).toBe("Template title");
  });

  it("always keeps the default id and updated_at", () => {
    const result = matter(
      applyArticleTemplate(
        defaultFileContent,
        template({ id: "c686397e4a0f4f11683d", updated_at: "2024-01-01" }),
        date,
      ),
    );

    expect(result.data.id).toBeNull();
    expect(result.data.updated_at).toBe("");
  });

  it("uses the template body as is", () => {
    const body = "\n## A\n\ntext\n\n## B\n";
    const result = matter(
      applyArticleTemplate(defaultFileContent, template({}, body), date),
    );

    expect(result.content).toBe(body);
  });

  it("replaces {{date}} in the frontmatter and the body", () => {
    const result = matter(
      applyArticleTemplate(
        defaultFileContent,
        template(
          { title: "{{date}} diary", tags: ["d-{{date}}"] },
          "Written on {{date}}.\n{{date}}\n",
        ),
        date,
      ),
    );

    expect(result.data.title).toBe("2026-11-30 diary");
    expect(result.data.tags).toEqual(["d-2026-11-30"]);
    expect(result.content).toBe("Written on 2026-11-30.\n2026-11-30\n");
  });

  it("does not replace other variables", () => {
    const result = matter(
      applyArticleTemplate(
        defaultFileContent,
        template({}, "{{title}} {{ date }}\n"),
        date,
      ),
    );

    expect(result.content).toBe("{{title}} {{ date }}\n");
  });
});
