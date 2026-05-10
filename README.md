# Substack Scouter

昨日の自分を計測する「個」のスクリーニングツールです。

Next.js App Router + Static Export で実装し、GitHub Pages に公開できる構成にしています。

## Getting Started

ルートディレクトリで開発サーバーを起動します。

```bash
npm run dev
```

ブラウザで [http://localhost:3000](http://localhost:3000) を開いて確認します。

主な実装ファイルは `app/page.tsx`、データ定義は `app/lib/`、デザインは `app/globals.css` にあります。

## Build

```bash
npm run build
```

静的エクスポートの成果物は `out/` に生成されます。

## Deploy

GitHub Pages への公開は `GitHub-Pages公開手順.md` に従います。

重要な前提:

- `next.config.ts` は `output: "export"` を使用します。
- GitHub Actions は `BASE_PATH` をリポジトリ名から自動設定します。
- `package-lock.json` はコミット対象です。
