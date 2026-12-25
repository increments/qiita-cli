import {
  QiitaBadRequestError,
  QiitaBetaFeatureRequiredError,
  QiitaFetchError,
  QiitaForbiddenError,
  QiitaForbiddenOrBadRequestError,
  QiitaImageUploadRejectedError,
  QiitaInternalServerError,
  QiitaNotFoundError,
  QiitaRateLimitError,
  QiitaUnauthorizedError,
  QiitaUnknownError,
  QiitaUnprocessableEntityError,
} from "../qiita-api";
import {
  ImageNotFoundError,
  ImageStorageError,
  UnsupportedImageTypeError,
} from "./upload-image";

export const handleError = async (error: Error) => {
  const chalk = (await import("chalk")).default;

  switch (error.name) {
    // Qiita API
    case QiitaFetchError.name:
      console.error(
        chalk.red.bold(
          "Qiita APIへのリクエストでネットワークエラーが発生しました",
        ),
      );
      console.error(
        chalk.red("  インターネットに接続されているかご確認ください"),
      );
      break;
    case QiitaBadRequestError.name:
      console.error(chalk.red.bold("Qiita APIへのリクエストに失敗しました"));
      console.error(
        chalk.red("  記事、スライドファイルに不備がないかご確認ください"),
      );
      break;
    case QiitaUnauthorizedError.name:
      console.error(chalk.red.bold("Qiitaの認証に失敗しました"));
      console.error(
        chalk.red("  loginコマンドでQiitaにログインしているかご確認ください"),
      );
      console.error(
        chalk.red("  Qiitaのアクセストークンが正しいかご確認ください"),
      );
      break;
    case QiitaForbiddenError.name:
      console.error(chalk.red.bold("Qiita APIへのリクエストに失敗しました"));
      console.error(
        chalk.red("  Qiitaのアクセストークンが正しいかご確認ください"),
      );
      console.error(chalk.red(""));
      break;
    case QiitaBetaFeatureRequiredError.name:
      console.error(
        chalk.red.bold(
          "スライド機能はQiitaのベータ版を利用しているユーザーのみ利用できます",
        ),
      );
      break;
    case QiitaForbiddenOrBadRequestError.name:
      console.error(chalk.red.bold("Qiita APIへのリクエストに失敗しました"));
      console.error(
        chalk.red("  記事、スライドファイルに不備がないかご確認ください"),
      );
      console.error(
        chalk.red("  または、Qiitaのアクセストークンが正しいかご確認ください"),
      );
      console.error(chalk.red(""));
      break;
    case QiitaNotFoundError.name:
      console.error(chalk.red.bold("記事、スライドが見つかりませんでした"));
      console.error(
        chalk.red(
          "  Qiita上で記事、スライドが削除されていないかご確認ください",
        ),
      );
      break;
    case QiitaUnprocessableEntityError.name:
      console.error(chalk.red.bold("Qiita APIへのリクエストに失敗しました"));
      console.error(chalk.red(`  ${error.message}`));
      break;
    case QiitaRateLimitError.name:
      console.error(chalk.red.bold("Qiita APIのレートリミットに達しました"));
      console.error(chalk.red("  しばらく時間を置いてから再度お試しください"));
      break;
    case QiitaInternalServerError.name:
      console.error(chalk.red.bold("Qiitaのサーバーでエラーが発生しました"));
      console.error(chalk.red("  しばらく時間を置いてから再度お試しください"));
      break;
    case QiitaUnknownError.name:
      console.error(
        chalk.red.bold("Qiita APIへのリクエストで不明なエラーが発生しました"),
      );
      console.error(
        chalk.red(
          "  バグの可能性がある場合は、Qiita Discussionsよりご報告いただけると幸いです",
        ),
      );
      console.error(
        chalk.red("  https://github.com/increments/qiita-discussions"),
      );
      break;

    // Image upload
    case UnsupportedImageTypeError.name:
    case ImageNotFoundError.name:
    case QiitaImageUploadRejectedError.name:
      console.error(chalk.red.bold("画像をアップロードできませんでした"));
      console.error(chalk.red(`  ${error.message}`));
      break;
    case ImageStorageError.name:
      console.error(chalk.red.bold("画像のアップロードに失敗しました"));
      console.error(chalk.red(`  ${error.message}`));
      console.error(chalk.red("  再度お試しください"));
      break;

    default:
      console.error(chalk.red.bold(`エラーが発生しました (${error.message})`));
      console.error(
        chalk.red(
          "  バグの可能性がある場合は、Qiita Discussionsよりご報告いただけると幸いです",
        ),
      );
      console.error(
        chalk.red("  https://github.com/increments/qiita-discussions"),
      );
  }
};
