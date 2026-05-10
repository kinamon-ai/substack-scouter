# Substack Scouter — 実装サマリー

## 動作デモ

![Phase flow demo](/home/kinamon/.gemini/antigravity/brain/dd1fb3b8-3fe7-42d5-ab89-7dcb43d2a025/artifacts/demo_recording.webp)

````carousel
![ホーム画面](/home/kinamon/.gemini/antigravity/brain/dd1fb3b8-3fe7-42d5-ab89-7dcb43d2a025/artifacts/screenshot_home.png)
<!-- slide -->
![Phase 2 スクリーニング](/home/kinamon/.gemini/antigravity/brain/dd1fb3b8-3fe7-42d5-ab89-7dcb43d2a025/artifacts/screenshot_phase2.png)
````

## 実装内容

### 3フェーズ構成

| フェーズ | 内容 | 完了 |
|----------|------|------|
| **Phase 1** セルフチェック | 10項目 × 5段階スライダー評価、カテゴリ別可視化 | ✅ |
| **Phase 2** スクリーニング | 7つのガイド質問、低スコア領域のハイライト表示 | ✅ |
| **Phase 3** まとめ | スコアバー、宣言文（テンプレ＋自由記述）、Next Action | ✅ |

### 保存方式（3層）

| 層 | 方式 | 完了 |
|----|------|------|
| **自動保存** | localStorage（入力中リアルタイム保存） | ✅ |
| **JSON保存** | `.json`ファイルでダウンロード＆インポート | ✅ |
| **画像保存** | html2canvas-proでPNGエクスポート | ✅ |

### ファイル構成

```
.
├── app/
│   ├── globals.css          # デザインシステム
│   ├── layout.tsx           # ルートレイアウト
│   ├── page.tsx             # メインSPA
│   └── lib/
│       ├── checkItems.ts    # チェック項目＆質問データ
│       ├── storage.ts       # localStorage + JSON管理
│       └── scoring.ts       # スコア計算
├── .github/workflows/
│   └── deploy-pages.yml     # GitHub Pages デプロイ
├── next.config.ts           # Static export設定
├── package-lock.json
└── package.json
```

### デザイン

- **ダークモード基調**（`#0d1117`ベース）
- **グラスモーフィズム**カード
- **マイクロアニメーション**（フェードイン、hover効果）
- **レスポンシブ**対応（モバイル最適化済み）

## 起動方法

```bash
cd ~/product/substack_scouter\ 
npm run dev
```

## デプロイ

[GitHub-Pages公開手順.md](file:///home/kinamon/product/substack_scouter%20/GitHub-Pages%E5%85%AC%E9%96%8B%E6%89%8B%E9%A0%86.md) の §6〜§9 に従ってデプロイ可能。
