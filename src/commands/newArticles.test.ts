// Modified in a fork of increments/qiita-cli (custom/template branch):
// added tests for the `--template` option and `templates/default.md`.

import type { FileSystemRepo } from "../lib/file-system-repo";
import type { SlideFileSystemRepo } from "../lib/slide-file-system-repo";
import {
  ArticleTemplate,
  ArticleTemplateError,
  formatLocalDate,
  loadArticleTemplate,
} from "../lib/article-template";
import { getFileSystemRepo } from "../lib/get-file-system-repo";
import { getSlideFileSystemRepo } from "../lib/get-slide-file-system-repo";
import { newArticles } from "./newArticles";

jest.mock("../lib/get-file-system-repo");
jest.mock("../lib/get-slide-file-system-repo");
jest.mock("../lib/config", () => ({
  config: { getItemsRootDir: () => "items_root_dir" },
}));
jest.mock("../lib/article-template", () => ({
  ...jest.requireActual("../lib/article-template"),
  loadArticleTemplate: jest.fn(),
}));

const mockGetFileSystemRepo = jest.mocked(getFileSystemRepo);
const mockGetSlideFileSystemRepo = jest.mocked(getSlideFileSystemRepo);
const mockLoadArticleTemplate = jest.mocked(loadArticleTemplate);

describe("newArticles", () => {
  const fileSystemRepo = {
    createItem: jest.fn(),
  } as unknown as jest.Mocked<FileSystemRepo>;

  const slideFileSystemRepo = {
    createSlide: jest.fn(),
  } as unknown as jest.Mocked<SlideFileSystemRepo>;

  let logSpy: jest.SpyInstance;
  let errorSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.clearAllMocks();

    mockGetFileSystemRepo.mockResolvedValue(fileSystemRepo);
    mockGetSlideFileSystemRepo.mockResolvedValue(slideFileSystemRepo);
    fileSystemRepo.createItem.mockResolvedValue("article");
    slideFileSystemRepo.createSlide.mockResolvedValue("deck");
    mockLoadArticleTemplate.mockResolvedValue(null);

    logSpy = jest.spyOn(console, "log").mockImplementation();
    errorSpy = jest.spyOn(console, "error").mockImplementation();
  });

  afterEach(() => {
    logSpy.mockRestore();
    errorSpy.mockRestore();
    process.exitCode = undefined;
  });

  describe("--slide", () => {
    it("creates a slide", async () => {
      await newArticles(["--slide"]);

      expect(slideFileSystemRepo.createSlide).toHaveBeenCalledWith(undefined);
      expect(fileSystemRepo.createItem).not.toHaveBeenCalled();
      expect(logSpy).toHaveBeenCalledWith("created: deck.md");
    });

    it("creates a slide with the given basename", async () => {
      await newArticles(["--slide", "deck"]);

      expect(slideFileSystemRepo.createSlide).toHaveBeenCalledWith("deck");
    });

    it("does not look for templates", async () => {
      await newArticles(["--slide", "deck"]);

      expect(mockLoadArticleTemplate).not.toHaveBeenCalled();
    });

    it("fails with --template", async () => {
      await newArticles(["--slide", "--template", "blog", "deck"]);

      expect(slideFileSystemRepo.createSlide).not.toHaveBeenCalled();
      expect(errorSpy).toHaveBeenCalledWith(
        "Error: --template cannot be used with --slide",
      );
      expect(process.exitCode).toBe(1);
    });
  });

  describe("without --slide", () => {
    it("creates an article", async () => {
      await newArticles([]);

      expect(fileSystemRepo.createItem).toHaveBeenCalledWith(undefined);
      expect(slideFileSystemRepo.createSlide).not.toHaveBeenCalled();
    });
  });

  describe("templates", () => {
    const template: ArticleTemplate = {
      path: "items_root_dir/templates/blog.md",
      data: { tags: ["qiita"] },
      content: "# body\n",
    };
    const today = formatLocalDate(new Date());

    it("looks for templates/default.md without --template", async () => {
      await newArticles(["article"]);

      expect(mockLoadArticleTemplate).toHaveBeenCalledWith({
        rootDir: "items_root_dir",
        name: "default",
        required: false,
      });
    });

    it("creates an article as before when templates/default.md is missing", async () => {
      mockLoadArticleTemplate.mockResolvedValue(null);

      await newArticles(["article"]);

      expect(fileSystemRepo.createItem).toHaveBeenCalledWith("article");
      expect(fileSystemRepo.createItem.mock.calls[0]).toHaveLength(1);
    });

    it("uses templates/default.md when it exists", async () => {
      mockLoadArticleTemplate.mockResolvedValue(template);

      await newArticles(["article"]);

      expect(fileSystemRepo.createItem).toHaveBeenCalledWith("article", {
        template,
        date: today,
      });
    });

    it("requires the template given by --template", async () => {
      mockLoadArticleTemplate.mockResolvedValue(template);

      await newArticles(["--template", "blog", "article"]);

      expect(mockLoadArticleTemplate).toHaveBeenCalledWith({
        rootDir: "items_root_dir",
        name: "blog",
        required: true,
      });
      expect(fileSystemRepo.createItem).toHaveBeenCalledWith("article", {
        template,
        date: today,
      });
    });

    it("uses the same template for every basename", async () => {
      mockLoadArticleTemplate.mockResolvedValue(template);

      await newArticles(["--template", "blog", "a", "b"]);

      expect(mockLoadArticleTemplate).toHaveBeenCalledTimes(1);
      expect(fileSystemRepo.createItem.mock.calls).toEqual([
        ["a", { template, date: today }],
        ["b", { template, date: today }],
      ]);
    });

    it("creates no file when the template cannot be loaded", async () => {
      mockLoadArticleTemplate.mockRejectedValue(
        new ArticleTemplateError(
          "template not found: items_root_dir/templates/none.md",
        ),
      );

      await newArticles(["--template", "none", "a", "b"]);

      expect(mockGetFileSystemRepo).not.toHaveBeenCalled();
      expect(fileSystemRepo.createItem).not.toHaveBeenCalled();
      expect(errorSpy).toHaveBeenCalledWith(
        "Error: template not found: items_root_dir/templates/none.md",
      );
      expect(process.exitCode).toBe(1);
    });

    it("rethrows unexpected errors", async () => {
      mockLoadArticleTemplate.mockRejectedValue(new Error("EACCES"));

      await expect(newArticles(["a"])).rejects.toThrow("EACCES");
      expect(fileSystemRepo.createItem).not.toHaveBeenCalled();
    });
  });
});
