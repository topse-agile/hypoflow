# hypoflow

> A graph-based hypothesis validation engine for startup learning

スタートアップの仮説検証フレームワーク（Lean Canvas、VPC、ペルソナなど）を
**グラフのノードとエッジ**として統一的に表現するエンジン。エッジに LLM 変換を
持たせることで、任意の仮説検証フローを構築・実行できます。

詳細な仕様は [SPEC.md](./SPEC.md) を参照してください。

## アーキテクチャ

```
engine/        # ノード・エッジ定義と依存解決 / LLM 実行 / 整合性チェック
  graph.ts        依存解決・テンプレート変数解決
  runner.ts       エッジの LLM 実行（structured outputs）
  validator.ts    フレームワーク間の整合性チェック
frameworks/    # フレームワーク定義（vpc / lean-canvas / persona / ...）
edges/         # エッジ定義（default-journey）
components/     # レイアウト（Grid / TwoBlock / Column）/ グラフ表示 / エディタ
app/           # Next.js App Router（認証 / 管理 / ジャーニー画面）
lib/ai/prompts/ # プロンプト（外部ファイル管理）
```

## セットアップ

```bash
npm install

# .env を用意（.env.example をコピー）
cp .env.example .env
# SESSION_PASSWORD（32文字以上）と ANTHROPIC_API_KEY を設定

# DB を作成し、管理者アカウントを投入
npm run db:push
npm run db:seed     # 既定: id="admin" / password="admin"

npm run dev
```

`http://localhost:3000` を開き、管理者でログイン → `/admin` で受講生アカウントを
一括発行（CSV ダウンロード）できます。

## 使い方（デフォルトジャーニー）

1. ジャーニーを作成し、事業アイデアを自由記述する
2. VPC 画面で「⚡ 自由記述から VPC を生成」を実行（LLM が叩き台を生成）
3. Lean Canvas → ペルソナ → 課題インタビュースクリプトと順に生成・編集
4. ジャーニー画面の「整合性チェック」で VPC × Lean Canvas × ペルソナの矛盾を検出

## 拡張

- **Level 1**: `frameworks/` と `edges/` に定義ファイルを追加し、
  `frameworks/index.ts` / `edges/index.ts` に登録するだけで新しいフレームワーク・
  エッジが追加されます（レイアウトはプリセットを選択）。
- **Level 2**: 複雑な UI が必要な場合は `layout.type: "custom"` を指定し、
  `components/layouts/index.tsx` の `CUSTOM_COMPONENTS` にコンポーネントを登録します。

## ライセンス

MIT License. 詳細は [LICENSE](./LICENSE) を参照してください。
