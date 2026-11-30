# qiita-cli（個人用フォーク版 / 非公式）

> [!WARNING]
> **これは公式の Qiita CLI ではありません。**
> [increments/qiita-cli](https://github.com/increments/qiita-cli)（Apache-2.0）を [ssmbc2929bartok](https://github.com/ssmbc2929bartok) が個人利用のためにフォークし、改変したものです。
> Qiita 株式会社（Increments）はこのフォーク版に関与しておらず、このフォーク版についての問い合わせ先でもありません。
> npm には公開していません。公式版を使う場合は `@qiita/qiita-cli` を npm からインストールしてください。

公式版との違いは、`new` コマンドで記事のテンプレートを使えることだけです。
それ以外の機能や使い方は、公式版の README を参照してください。

- 公式リポジトリ: https://github.com/increments/qiita-cli
- 公式 README: https://github.com/increments/qiita-cli/blob/main/README.md

## インストール

GitHub の `custom/template` ブランチから直接インストールします。インストール時に `prepare` スクリプトで `dist/` がビルドされます。

```console
npm install -D github:ssmbc2929bartok/qiita-cli#custom/template
```

## テンプレートから記事を作成する

記事ファイルのルート（`--root` の指定先。指定がなければ実行したディレクトリ）直下の `templates/` に Markdown ファイルを置くと、それをもとに記事ファイルを作成できます。`public/` の中には置かないでください（記事として扱われてしまいます）。

```console
# templates/blog.md を使う
npx qiita new 記事のファイルのベース名 --template blog

# templates/default.md があればそれを使い、なければ公式版と同じ内容で作成する
npx qiita new 記事のファイルのベース名
```

テンプレートの例（`templates/default.md`）:

```markdown
---
tags:
  - ""
ignorePublish: true
---

# はじめに

{{date}} に作成

# まとめ
```

- frontmatter に書いたキーだけが公式版の初期値を上書きします。`title` を書かなければファイルのベース名になります。
- `id` と `updated_at` は、テンプレートに何を書いても公式版の初期値（`null` と `''`）になります。
- 本文はテンプレートの本文をそのまま使います。
- `{{date}}` は作成日（ローカル時刻、`YYYY-MM-DD`）に置き換わります。frontmatter と本文の両方で使えます。ほかの変数はありません。
- 複数のベース名を渡すと、すべてに同じテンプレートを使います。
- テンプレートが見つからない場合や frontmatter が壊れている場合は、エラーになり記事ファイルは作られません。
- 同名の記事ファイルがすでにある場合の動作は公式版と同じです。
- `--slide` とは併用できません。スライドの作成ではテンプレートを使いません。

## 公式版からの変更点

Apache License 2.0 第4条に基づき、変更したファイルを示します。変更したソースファイルの先頭にも、その旨を記載しています。

変更したファイル:

- `README.md`（このフォーク版用の内容に置き換え）
- `package.json`（`prepare` スクリプトで `dist/` をビルドするように変更）
- `src/commands/newArticles.ts`、`src/commands/newArticles.test.ts`
- `src/commands/help.ts`
- `src/lib/file-system-repo.ts`、`src/lib/file-system-repo.test.ts`

追加したファイル:

- `src/lib/article-template.ts`、`src/lib/article-template.test.ts`

## ライセンス

公式版と同じく Apache License 2.0 です。[LICENSE.md](./LICENSE.md) を参照してください。著作権表示は公式版のものを残しています。
