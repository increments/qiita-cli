import {
  QiitaBadRequestError,
  QiitaBetaFeatureRequiredError,
  QiitaForbiddenOrBadRequestError,
  QiitaImageUploadRejectedError,
  QiitaNotFoundError,
} from "../qiita-api";
import { handleError } from "./error-handler";
import { ImageNotFoundError } from "./upload-image";

// chalk is ESM-only; stub it so the dynamic import() works under ts-jest's
// CommonJS transform.
jest.mock(
  "chalk",
  () => ({
    __esModule: true,
    default: {
      red: Object.assign((s: string) => s, { bold: (s: string) => s }),
    },
  }),
  { virtual: true },
);

describe("handleError", () => {
  let errorSpy: jest.SpyInstance;

  const printedMessages = () =>
    errorSpy.mock.calls.map(([message]) => message as string).join("\n");

  beforeEach(() => {
    jest.clearAllMocks();
    errorSpy = jest.spyOn(console, "error").mockImplementation();
  });

  afterEach(() => {
    errorSpy.mockRestore();
  });

  it("mentions articles and slides on a bad request", async () => {
    await handleError(new QiitaBadRequestError("bad request"));

    expect(printedMessages()).toContain(
      "  記事、スライドファイルに不備がないかご確認ください",
    );
  });

  it("mentions articles and slides on a forbidden or bad request", async () => {
    await handleError(new QiitaForbiddenOrBadRequestError("forbidden"));

    expect(printedMessages()).toContain(
      "  記事、スライドファイルに不備がないかご確認ください",
    );
  });

  it("mentions articles and slides when not found", async () => {
    await handleError(new QiitaNotFoundError("not found"));

    expect(printedMessages()).toContain("記事、スライドが見つかりませんでした");
    expect(printedMessages()).toContain(
      "  Qiita上で記事、スライドが削除されていないかご確認ください",
    );
  });

  it("explains that the slide feature is limited to beta users", async () => {
    await handleError(
      new QiitaBetaFeatureRequiredError("Beta feature required"),
    );

    expect(printedMessages()).toContain(
      "スライド機能はQiitaのベータ版を利用しているユーザーのみ利用できます",
    );
  });

  it("shows the reason Qiita rejected an image", async () => {
    await handleError(
      new QiitaImageUploadRejectedError("Asset size too large"),
    );

    expect(printedMessages()).toBe(
      ["画像をアップロードできませんでした", "  Asset size too large"].join(
        "\n",
      ),
    );
  });

  it("shows the path of an image that does not exist", async () => {
    await handleError(new ImageNotFoundError("images/missing.png"));

    expect(printedMessages()).toBe(
      [
        "画像をアップロードできませんでした",
        "  'images/missing.png' が見つかりませんでした",
      ].join("\n"),
    );
  });
});
