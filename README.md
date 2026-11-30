![Qiita CLI](https://qiita-image-store.s3.ap-northeast-1.amazonaws.com/0/88/92b6e4ce-4803-b06e-2d56-e7a9507c612f.png)

> [!NOTE]
> これは [increments/qiita-cli](https://github.com/increments/qiita-cli) の個人用フォーク版です（`custom/template` ブランチ）。公式版ではありません。
> 公式版に、`new` コマンドで記事のテンプレートを使う機能を追加しています。使い方は「[テンプレートから記事を作成する（フォーク版の機能）](#テンプレートから記事を作成するフォーク版の機能)」を参照してください。
>
> 変更したファイル: `README.md`、`package.json`（`prepare` で `dist` をビルドするように変更）、`src/commands/newArticles.ts`、`src/commands/newArticles.test.ts`、`src/commands/help.ts`、`src/lib/file-system-repo.ts`、`src/lib/file-system-repo.test.ts`
> 追加したファイル: `src/lib/article-template.ts`、`src/lib/article-template.test.ts`
>
> GitHub から直接インストールします（npm には公開していません）。
>
> ```console
> npm install -D github:ssmbc2929bartok/qiita-cli#custom/template
> ```

# Qiita CLI、Qiita Preview へようこそ！

Qiita CLI とは、手元の環境で記事の執筆・プレビュー・投稿ができるツールです。
Qiita CLI を使うことで、普段お使いのエディタなどを使って記事の執筆・投稿がしやすくなります。

## ご利用の前に

Qiita CLI、Qiita Preview を利用されたら、[利用規約](https://qiita.com/terms)、[プライバシーポリシー](https://qiita.com/privacy)に同意したものとみなします。

こちらの記事リンクもご覧ください

- [コミュニティガイドライン](https://help.qiita.com/ja/articles/qiita-community-guideline)
- [良い記事を書くためのガイドライン](https://help.qiita.com/ja/articles/qiita-article-guideline)
- [Markdown 記法 チートシート](https://qiita.com/Qiita/items/c686397e4a0f4f11683d)

#### ⭐ スターのお願い

少しでも興味が湧いたり、実際に使用してみてQiita CLIが便利だと感じたら、ぜひGitHubリポジトリにスターをつけていただけると嬉しいです。
スターをいただけると、開発のモチベーションが上がり、さらに良いツールをみなさんにお届けする力になります。

#### 📝 記事投稿のお願い

Qiita CLIを使って記事が書けたら、ぜひQiitaに投稿してみてください。
投稿された記事は、多くの人々に役立ち、知識が共有されることに繋がります。
どんな些細な内容でも大丈夫ですので、ぜひ気軽にご投稿ください🙇‍♂️

[Qiita CLIに関する記事](https://qiita.com/search?sort=created&q=%22Qiita+CLI%22)

#### 👉🏻 ご質問・フィードバックについて

より多くのフィードバックが集まることで、みなさんのお役に立てる機能をどんどん追加することができます。

- よくあるお問い合わせ等を記載しております → [FAQ](#FAQ)
- 不具合やご意見などございましたら[Qiita Discussions](https://github.com/increments/qiita-discussions/discussions)へご投稿ください。

## Qiita CLI の導入方法について

### 1. 事前準備

Qiita CLI を使うには `Node.js 22.22.1` 以上が必要です。
Node.js をはじめて使う場合はインストールする必要があります。

### 2. Qiita CLI をインストールする

> [!WARNING]
> Qiita公式で提供している Qiita CLI の npm package 名は **@qiita/qiita-cli** となります。
> その他は異なるパッケージがインストールされてしまいます。必ずご確認の上、インストールしてください。

Qiita のコンテンツを管理したいディレクトリで、以下のコマンドを実行します。

```console
npm install @qiita/qiita-cli --save-dev
```

以下のコマンドでバージョンが表示されればインストール完了です。

```console
npx qiita version
```

### 3. Qiita CLI をアップデートする

Qiita CLI をアップデートする場合は以下のコマンドを実行します。

```console
npm install @qiita/qiita-cli@latest
```

## Qiita CLI のセットアップ方法について

### init コマンドを実行する

以下のコマンドを実行することで、

- .gitignore
- GitHub Actions のワークフローファイル
  - 「GitHub で記事を管理する」の項目を参照
- ユーザー設定ファイル（qiita.config.json）
  - 「ユーザー設定ファイルについて」の項目を参照

が生成されます。

```console
npx qiita init
```

### Qiita のトークンを発行する

以下の流れでトークンを発行してください。

- [https://qiita.com/settings/tokens/new](https://qiita.com/settings/tokens/new?read_qiita=1&write_qiita=1&description=qiita-cli) へログインした状態でアクセスします。
  - トークンの権限には「read_qiita」と「write_qiita」を設定します。

発行したトークンは`Qiita CLIのログイン`、`GitHubで記事を管理する`で利用します。

### Qiita CLI のログイン

以下のコマンドより発行したトークンの登録を行います。

```console
npx qiita login
```

```console
発行したトークンを入力: トークンを入力しEnterキーを押す
Hi ユーザー名!
```

トークンを登録することで、Qiita のアカウントと紐付けがされ、記事の取得や投稿、更新が行えるようになります。

## Qiita Preview の起動（プレビュー画面の表示）

本文の執筆は、ブラウザでプレビューしながら確認できます。  
ブラウザでプレビューするためには以下のコマンドを実行します。コマンド実行時に、Qiita に投稿している記事がダウンロードされます。

```console
npx qiita preview
```

コマンド実行すると、Qiita Preview(プレビュー画面)にアクセスすることが可能になります。  
プレビュー画面のデフォルトの URL は http://localhost:8888 です。

### 記事ファイルの配置について

1 つの記事の内容は、1 つの markdown ファイル（◯◯.md）で管理します。  
記事ファイルは`public`ディレクトリ内に含める必要があります。

```console
.
└─ public
   ├── newArticle001.md
   └── newArticle002.md
```

## Qiita CLI で記事を管理する

### 記事の作成

Qiita Preview 上の「新規記事作成」ボタン、または以下のコマンドで新規記事を作成できます。

```console
npx qiita new 記事のファイルのベース名
```

記事のファイルのベース名は自由に変更が可能です。

> 記事のファイル名を`newArticle001.md`にしたい場合は`newArticle001`にします。
>
> 例): `$ npx qiita new newArticle001`

作成された記事ファイルの中身は次のようになっています。

```yaml
---
title: newArticle001 # 記事のタイトル
tags:
  - "" # タグ（ブロックスタイルで複数タグを追加できます。記述した順番で投稿されます）
private: false # true: 限定共有記事 / false: 公開記事
updated_at: "" # 記事を投稿した際に自動的に記事の更新日時に変わります
id: null # 記事を投稿した際に自動的に記事のUUIDに変わります
organization_url_name: null # 関連付けるOrganizationのURL名
slide: false # true: スライドモードON / false: スライドモードOFF
ignorePublish: false # true: `publish`コマンドにおいて無視されます（Qiitaに投稿されません） / false: `publish`コマンドで処理されます（Qiitaに投稿されます）
posting_campaign_uuid: null # 紐付ける記事投稿キャンペーンのUUID（UUIDは`posting-campaigns`コマンドで確認できます）
agreed_posting_campaign_term: false # true: キャンペーンの規約に同意する（`posting_campaign_uuid`を指定する場合は`true`が必須です）
---
# new article body
```

ファイルの上部には`---`に挟まれる形で記事の設定（Front Matter）が含まれています。  
ここに記事のタイトル（title）やタグ(tags)などを yaml 形式で指定します。

### テンプレートから記事を作成する（フォーク版の機能）

記事ファイルのルート（`--root` の指定先。指定がなければ実行したディレクトリ）直下の `templates/` に Markdown ファイルを置くと、それをもとに記事ファイルを作成できます。`public/` の中には置かないでください。

```console
# templates/blog.md を使う
npx qiita new 記事のファイルのベース名 --template blog
# templates/default.md があればそれを使い、なければ通常どおり作成する
npx qiita new 記事のファイルのベース名
```

- frontmatter に書いたキーだけが初期値を上書きします。`title` を書かなければファイルのベース名になります。
- `id` と `updated_at` は、テンプレートに何を書いても初期値（`null` と `''`）になります。
- 本文はテンプレートの本文をそのまま使います。
- `{{date}}` は作成日（ローカル時刻、`YYYY-MM-DD`）に置き換わります。frontmatter と本文の両方で使えます。
- テンプレートが見つからない場合や frontmatter が壊れている場合は、エラーになり記事ファイルは作られません。
- `--slide` とは併用できません。スライドの作成ではテンプレートを使いません。

### 記事の投稿・更新

Qiita Preview 上の「記事を投稿する」ボタン、または以下のコマンドで投稿・更新ができます。

```console
npx qiita publish 記事のファイルのベース名
```

以下のコマンドで全ての記事を反映させることができます。

```console
npx qiita publish --all
```

`--force`オプションを用いることで、強制的に記事ファイルの内容を Qiita に反映させます。

```console
npx qiita publish 記事ファイルのベース名 --force
# -f は --force のエイリアスとして使用できます。
npx qiita publish 記事ファイルのベース名 -f
```

### 記事の削除

Qiita CLI、Qiita Preview から記事の削除はできません。  
`public`ディレクトリから markdown ファイルを削除しても Qiita 上では削除はされません。

[Qiita](https://qiita.com)上で記事の削除を行なえます。

## Qiita CLI でスライドを管理する

Qiita CLI では、[Marp](https://marp.app/) 形式の markdown ファイルでスライドを作成し、Qiita に投稿できます。

> [!NOTE]
> スライド機能は、Qiita のベータ版を利用しているユーザーのみ利用できます。
> それ以外のユーザーが`pull`、`preview`、`publish`コマンドを実行した場合、スライドの同期は行われず、`preview`にもスライドは表示されません。`publish --all`はスライドを投稿せずに記事だけを投稿し、ファイル名を指定してスライドを投稿しようとした場合はエラーになります。

### スライドファイルの配置について

1 つのスライドの内容は、1 つの markdown ファイル（◯◯.md）で管理します。  
スライドファイルは記事ファイルと同じく`public`ディレクトリ内に含める必要があります。  
frontmatter に`marp: true`があるファイルがスライド、ないファイルが記事として扱われます。

```console
.
└─ public
   ├── newArticle001.md
   └── slides
       ├── newSlide001.md
       └── newSlide002.md
```

ファイル名を指定せずに作成したスライドと、Qiita 上にだけあるスライドは`public/slides`ディレクトリに保存されます。

### スライドの作成

Qiita Preview 上の「新規スライド作成」ボタン、または以下のコマンドで新規スライドを作成できます。

```console
npx qiita new --slide スライドのファイルのベース名
```

作成されたスライドファイルの中身は次のようになっています。

```markdown
---
title: newSlide001 # スライドのタイトル
id: null # スライドを投稿した際に自動的にスライドのUUIDに変わります
updated_at: null # スライドを投稿した際に自動的にスライドの更新日時に変わります
description: "" # スライドの説明
ignorePublish: false # true: `publish`コマンドにおいて無視されます（Qiitaに投稿されません） / false: `publish`コマンドで処理されます（Qiitaに投稿されます）
visibility:
  type: public # スライドの公開範囲（下記参照）
marp: true
theme: default # Marp のテーマ
---

# Title

---

# Page 2
```

`title`、`id`、`updated_at`、`description`、`ignorePublish`、`visibility`以外の項目（`theme`、`paginate`など）は、Marp のディレクティブとしてそのままスライドに反映されます。  
本文は`---`でページを区切ります。

`visibility.type`にはスライドの公開範囲を次のいずれかで指定します。

| `type`         | 公開範囲     |
| -------------- | ------------ |
| `public`       | 全体公開     |
| `only_me`      | 自分のみ     |
| `url`          | リンク限定   |
| `members_only` | メンバー限定 |

`members_only`の場合は、スライドを共有するユーザーまたは Organization の URL 名を`url_names`に指定します。

```yaml
visibility:
  type: members_only
  url_names:
    - alice
    - increments
```

一度全体公開したスライドは、他の公開範囲に戻せません。

### スライドの投稿・更新

Qiita Preview 上の「スライドを投稿する」ボタン、または記事と同じ`publish`コマンドで投稿・更新ができます。

```console
npx qiita publish スライドのファイルのベース名
```

`npx qiita publish --all`を実行すると、記事とあわせて全てのスライドを反映させます。`ignorePublish: true`のスライドは対象外です。

### スライドの同期

`pull`、`preview`コマンドを実行すると、記事とあわせて Qiita 上のスライドも`public`ディレクトリに同期されます。

## GitHub で記事を管理する

### GitHub の設定について

以下の流れで設定を行うことで、GitHub の特定のブランチにコミットしたタイミングで記事の投稿や更新を行うことが可能になります。

1. GitHub にリポジトリを作成します。
1. https://github.com/[ユーザー名]/[リポジトリ名]/settings/secrets/actions から、シークレットに`QIITA_TOKEN`という名前で発行した Qiita のトークンを保存します。
1. qiita init を実行したディレクトリ全体を作成したリポジトリにプッシュします。

デフォルトは`main`または`master`ブランチにコミットがあった場合、自動で Qiita へ記事の投稿・更新がされます。  
処理の実行の条件は`.github/workflows/publish.yml`から変更することが可能です。

## Qiita CLI のコマンド、オプションについて

### help

簡単なヘルプが見れます。

```console
npx qiita help
```

### pull

記事ファイル、スライドファイルを Qiita と同期します。  
Qiita 上で更新を行い、手元で変更を行っていない記事ファイル、スライドファイルのみ同期されます。

```console
npx qiita pull
```

`--force`オプションを用いることで、強制的に Qiita 上の内容を記事ファイル、スライドファイルに反映させます。

```console
npx qiita pull --force
# -f は --force のエイリアスとして使用できます。
npx qiita pull -f
```

### posting-campaigns

開催中の記事投稿キャンペーンの一覧を表示します。（最大100件）  
記事を紐付ける際に frontmatter へ指定する UUID や、規約 URL を確認できます。

```console
npx qiita posting-campaigns
```

### version

Qiita CLI のバージョンを確認できます。

```console
npx qiita version
```

## ユーザー設定ファイルについて

`npx qiita init`コマンドで生成される`qiita.config.json`について説明します。  
このファイルを用いて、Qiita CLI の設定を行うことができます。  
設定できるオプションは以下の通りです。

- includePrivate: qiita.com からダウンロードして保存する記事に限定共有記事を含めるかどうかを選べます。デフォルトは`false`です。
- host: `qiita preview`コマンドで利用するホストを指定できます。デフォルトは`localhost`です。
- port: `qiita preview`コマンドで利用するポートを指定できます。デフォルトは`8888`です。

## オプション

### --credential \<credential_dir>

Qiita CLI の認証情報（`credentials.json`）を配置する・しているディレクトリを指定できます。
デフォルトでは`$XDG_CONFIG_HOME/qiita-cli`もしくは`$HOME/.config/qiita-cli`になっています。

```console
npx qiita login --credential ./my_conf/
npx qiita preview --credential ./my_conf/
```

### --config \<config_dir>

Qiita CLI の設定情報（`qiita.config.json`）を配置する・しているディレクトリを指定できます。

デフォルトでは、カレントディレクトリになります。

例）

```console
npx qiita login --config ./my_conf/
npx qiita preview --config ./my_conf/
```

### --root \<root_dir>

記事ファイルがダウンロードされるディレクトリを指定できます。  
デフォルトでは、カレントディレクトリになります。

例）

```console
npx qiita preview --root ./my_articles/
npx qiita publish c732657828b83976db47 --root ./my_articles/
```

### --verbose

詳細なログを出力できます。

```console
npx qiita login --verbose
npx qiita preview --verbose
```

## FAQ

### 限定共有投稿をする方法がわからない

[ユーザー設定ファイル](#%E3%83%A6%E3%83%BC%E3%82%B6%E3%83%BC%E8%A8%AD%E5%AE%9A%E3%83%95%E3%82%A1%E3%82%A4%E3%83%AB%E3%81%AB%E3%81%A4%E3%81%84%E3%81%A6)で下記指定をします。  
`includePrivate: true` (デフォルトは`false`です。)  
qiita.com からダウンロードして保存する記事に限定共有記事を含めるかどうかを選べます。

[記事ファイル](#%E8%A8%98%E4%BA%8B%E3%81%AE%E4%BD%9C%E6%88%90)で下記指定をします。  
`private: true`（private: false # true: 限定共有記事 / false: 公開記事）

### エラーが出て解決しない

現在、エラー内容が適切に表示できていない場合がございます。

エラーを解決できない場合は、こちらのDiscussions も参考にしてみてください🙇  
https://github.com/increments/qiita-discussions/discussions/561

## 不具合・ご意見は Discussions へ

不具合・ご意見等ございましたら[Qiita Discussions](https://github.com/increments/qiita-discussions/discussions)へお寄せください。
