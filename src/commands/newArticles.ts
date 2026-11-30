// Modified in a fork of increments/qiita-cli (custom/template branch):
// added the `--template <name>` option and `templates/default.md` support.

import arg from "arg";
import {
  ArticleTemplate,
  ArticleTemplateError,
  DEFAULT_TEMPLATE_NAME,
  formatLocalDate,
  loadArticleTemplate,
} from "../lib/article-template";
import { config } from "../lib/config";
import { getFileSystemRepo } from "../lib/get-file-system-repo";
import { getSlideFileSystemRepo } from "../lib/get-slide-file-system-repo";

const createWithBasenames = async (
  basenames: string[],
  createItem: (basename?: string) => Promise<string | undefined>,
) => {
  if (basenames.length === 0) {
    const createdFileName = await createItem();
    if (createdFileName) {
      console.log(`created: ${createdFileName}.md`);
    } else {
      console.error("Error: failed to create");
    }
    return;
  }

  for (const basename of basenames) {
    const createdFileName = await createItem(basename);
    if (createdFileName) {
      console.log(`created: ${createdFileName}.md`);
    } else {
      console.error(`Error: '${basename}.md' is already exist`);
    }
  }
};

export const newArticles = async (argv: string[]) => {
  const args = arg(
    {
      "--slide": Boolean,
      "--template": String,
    },
    { argv },
  );

  const templateName = args["--template"];

  if (args["--slide"]) {
    if (templateName !== undefined) {
      console.error("Error: --template cannot be used with --slide");
      process.exitCode = 1;
      return;
    }
    const slideFileSystemRepo = await getSlideFileSystemRepo();
    await createWithBasenames(args._, (basename) =>
      slideFileSystemRepo.createSlide(basename),
    );
  } else {
    // Load the template before creating any file, so that no file is created
    // when the template is missing or broken.
    let template: ArticleTemplate | null;
    try {
      template = await loadArticleTemplate({
        rootDir: config.getItemsRootDir(),
        name: templateName ?? DEFAULT_TEMPLATE_NAME,
        required: templateName !== undefined,
      });
    } catch (err) {
      if (err instanceof ArticleTemplateError) {
        console.error(`Error: ${err.message}`);
        process.exitCode = 1;
        return;
      }
      throw err;
    }
    const date = formatLocalDate(new Date());

    const fileSystemRepo = await getFileSystemRepo();
    await createWithBasenames(args._, (basename) =>
      template
        ? fileSystemRepo.createItem(basename, { template, date })
        : fileSystemRepo.createItem(basename),
    );
  }
};
