import { getQiitaApiInstance } from "../lib/get-qiita-api-instance";
import { uploadImage } from "../lib/upload-image";
import { upload } from "./upload";

jest.mock("../lib/get-qiita-api-instance");
jest.mock("../lib/upload-image");

const mockGetQiitaApiInstance = jest.mocked(getQiitaApiInstance);
const mockUploadImage = jest.mocked(uploadImage);

describe("upload", () => {
  const qiitaApi = {} as Awaited<ReturnType<typeof getQiitaApiInstance>>;

  class ProcessExitError extends Error {
    constructor(public readonly code: string | number | null | undefined) {
      super(`process.exit(${code})`);
    }
  }

  let exitSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.resetAllMocks();
    mockGetQiitaApiInstance.mockResolvedValue(qiitaApi);
    jest.spyOn(console, "log").mockImplementation();
    jest.spyOn(console, "error").mockImplementation();
    exitSpy = jest
      .spyOn(process, "exit")
      .mockImplementation((code?: string | number | null) => {
        throw new ProcessExitError(code);
      });
  });

  afterEach(() => {
    exitSpy.mockRestore();
  });

  it("prints the download URL of every uploaded image", async () => {
    mockUploadImage
      .mockResolvedValueOnce("https://image-store.example/first.png")
      .mockResolvedValueOnce("https://image-store.example/second.png");

    await upload(["first.png", "second.png"]);

    expect(mockUploadImage).toHaveBeenCalledWith({
      filePath: "first.png",
      qiitaApi,
    });
    expect(mockUploadImage).toHaveBeenCalledWith({
      filePath: "second.png",
      qiitaApi,
    });
    expect(console.log).toHaveBeenNthCalledWith(
      1,
      "https://image-store.example/first.png",
    );
    expect(console.log).toHaveBeenNthCalledWith(
      2,
      "https://image-store.example/second.png",
    );
  });

  it("uploads nothing when an unknown option is given", async () => {
    await expect(upload(["first.png", "--dry-run"])).rejects.toThrow(
      "unknown or unexpected option: --dry-run",
    );

    expect(mockUploadImage).not.toHaveBeenCalled();
  });

  it("requires at least one file", async () => {
    await expect(upload([])).rejects.toThrow(ProcessExitError);

    expect(mockUploadImage).not.toHaveBeenCalled();
    expect(exitSpy).toHaveBeenCalledWith(1);
  });
});
