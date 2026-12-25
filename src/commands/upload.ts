import process from "node:process";
import arg from "arg";
import { getQiitaApiInstance } from "../lib/get-qiita-api-instance";
import { uploadImage } from "../lib/upload-image";

export const upload = async (argv: string[]) => {
  const args = arg({}, { argv });

  if (args._.length === 0) {
    console.error("Error: no image file is specified");
    process.exit(1);
    return;
  }

  const qiitaApi = await getQiitaApiInstance();

  for (const filePath of args._) {
    console.log(await uploadImage({ filePath, qiitaApi }));
  }
};
