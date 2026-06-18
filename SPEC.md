# hypoflow — SPEC.md

> A graph-based hypothesis validation engine for startup learning

---

## Vision

スタートアップの仮説検証に使われる思考フレームワーク（Lean Canvas、VPC、ペルソナなど）を、**グラフのノードとエッジ**として統一的に表現する。LLMによる変換をエッジに持たせることで、任意の仮説検証フローを構築・実行できるエンジン。

課題インタビュースクリプトやプロトタイプ仕様書といったアウトプットも、同じ「フレームワーク」として定義できる。フレームワーク間の変換はすべてエッジとプロンプトで表現され、**フレームワークの追加＝ツールの拡張**という構造になっている。

演習ツールとしての側面では、受講生が既存フレームワークを使いながら仮説を検証し、さらに新しいフレームワークやエッジを定義することで**ツール自体を拡張する**という体験を提供する。

---

## Core Concept

### フレームワーク = ノード群の定義

フレームワークとは以下の3つからなる：

1. **フィールド（要素）の集合** — グラフのノード群
2. **可視化定義** — フィールドをどのようなレイアウトで表示するか
3. **内部整合性ルール** — フレームワーク内のフィールド間の矛盾を検出するルール（オプション）

```typescript
type Framework = {
  id: string
  name: string
  fields: Field[]
  layout: LayoutDef
  validations?: Rule[]
}

type Field = {
  id: string
  label: string
  description: string
  type: "text" | "list" | "markdown"
}
```

重要なのは、**VPCやLean Canvasだけでなく、課題インタビュースクリプトや仮想顧客ヒアリング結果も同じフレームワークとして定義できる**こと。フレームワークは入力にも出力にもなる。

### グラフ = フレームワーク要素間のエッジ

フレームワークのフィールドはグラフのノードであり、ノード間に自由にエッジを引ける。エッジはフレームワーク内でも、フレームワークをまたいでも定義できる。

```typescript
type Edge = {
  id: string
  label: string
  sources: FieldRef[]   // 入力ノード（複数可、フレームワーク横断可）
  target: FieldRef      // 出力ノード
  prompt: string        // LLMへの変換プロンプト（テンプレート変数使用可）
}

type FieldRef = {
  frameworkId: string
  fieldId: string | "*"  // "*" はフレームワーク全フィールドを参照
}
```

### プロンプトテンプレート変数

エッジのプロンプトでは、任意のフレームワークの任意のフィールドをテンプレート変数として参照できる。

```
{{frameworkId.fieldId}}

例：
"{{persona.behavior}}という特性を持つ{{persona.name}}へのインタビューを想定し、
 {{lean_canvas.problem}}に関する課題インタビュースクリプトを作成してください。"
```

---

## 組み込みフレームワーク

hypoflow が最初から提供するフレームワーク群。エンジンの参照実装でもある。

### Value Proposition Canvas (vpc)

| フィールドID | ラベル |
|---|---|
| customer_jobs | Customer Jobs |
| pains | Pains |
| gains | Gains |
| products_services | Products & Services |
| pain_relievers | Pain Relievers |
| gain_creators | Gain Creators |

**レイアウト**：`two-block`（左：顧客側、右：価値提案側）

### Lean Canvas (lean_canvas)

| フィールドID | ラベル |
|---|---|
| problem | 課題 |
| existing_alternatives | 既存の代替品 |
| customer_segments | 顧客セグメント |
| early_adopters | アーリーアダプター |
| uvp | 独自の価値提案 |
| solution | ソリューション |
| channels | チャネル |
| revenue_streams | 収益の流れ |
| cost_structure | コスト構造 |
| key_metrics | 主要指標 |
| unfair_advantage | 圧倒的な優位性 |

**レイアウト**：`grid`（9マス）

### ペルソナ (persona)

| フィールドID | ラベル |
|---|---|
| name | 名前・属性 |
| behavior | 行動特性・価値観 |
| context | 課題が発生するシーン |
| tools | よく使うツール・情報源 |
| goal | ゴール・モチベーション |

**レイアウト**：`column`

---

## 組み込みエッジ（デフォルトジャーニー）

```
[自由記述]
  → vpc（叩き台生成）

vpc
  → lean_canvas（叩き台生成）

vpc + lean_canvas
  → persona（叩き台生成）

vpc × lean_canvas × persona
  → 整合性チェック・コンフリクト検出
    ※ コンフリクトはA優先 or B優先をユーザーが指定して解消
```

---

## 拡張フレームワークの例（受講生が定義するもの）

課題インタビュースクリプトも「フレームワーク」の一つとして定義できる。
Lean Canvasのフィールドをソースとするエッジを引くだけで、LLMが自動生成する。

### 課題インタビュースクリプト

```typescript
// frameworks/problem-interview.ts
export const problemInterview: Framework = {
  id: "problem_interview",
  name: "課題インタビュースクリプト",
  fields: [
    { id: "opening", label: "オープニング" },
    { id: "context_questions", label: "背景を探る質問" },
    { id: "problem_questions", label: "課題を深掘りする質問" },
    { id: "closing", label: "クロージング" },
  ],
  layout: { type: "column" },
}

// edges/problem-interview.ts
export const toProblemInterview: Edge = {
  id: "to_problem_interview",
  label: "課題インタビュースクリプト生成",
  sources: [
    { frameworkId: "lean_canvas", fieldId: "problem" },
    { frameworkId: "lean_canvas", fieldId: "customer_segments" },
    { frameworkId: "persona", fieldId: "*" },
  ],
  target: { frameworkId: "problem_interview", fieldId: "*" },
  prompt: `{{persona.name}}（{{persona.behavior}}）へのインタビューを想定し、
{{lean_canvas.problem}}に関する課題インタビュースクリプトを作成してください。`,
}
```

### ソリューションインタビュースクリプト

```typescript
// frameworks/solution-interview.ts
fields: [
  { id: "prototype_description", label: "プロトタイプの説明" },
  { id: "reaction_questions", label: "反応を探る質問" },
  { id: "willingness_questions", label: "支払意欲・採用意欲を確認する質問" },
  { id: "feedback_questions", label: "改善点を引き出す質問" },
]
sources: [lean_canvas.solution, lean_canvas.uvp, persona.*]
```

### プロトタイプ作成プロンプト

```typescript
// frameworks/prototype-prompt.ts
fields: [
  { id: "overview", label: "プロトタイプの概要" },
  { id: "screens", label: "主要画面リスト" },
  { id: "user_flow", label: "ユーザーフロー" },
  { id: "tech_stack", label: "推奨技術スタック" },
  { id: "prompt_output", label: "生成プロンプト全文" },
]
sources: [lean_canvas.solution, lean_canvas.uvp, lean_canvas.customer_segments]
```

---

## 拡張の2つのレベル

### Level 1: 定義ファイルを追加する

`frameworks/` と `edges/` にTypeScriptの定義ファイルを追加するだけで、新しいフレームワークとエッジがツールに追加される。レイアウトはプリセットを選ぶだけでUIが動く。コードを書く量は最小限。

### Level 2: カスタムコンポーネントを実装する

プリセットレイアウトでは表現できない複雑なUIや、独自のインタラクションが必要な場合はReactコンポーネントを実装する。レイアウト定義に `type: "custom"` を指定してコンポーネントを登録する。

---

## レイアウト定義

```typescript
type LayoutDef =
  | { type: "grid"; columns: number; cells: CellMapping[] }
  | { type: "two-block"; left: string[]; right: string[] }
  | { type: "column"; fields: string[] }
  | { type: "custom"; component: string }
```

---

## アーキテクチャ

```
hypoflow/
├── engine/
│   ├── graph.ts          # ノード・エッジの定義と依存解決
│   ├── runner.ts         # エッジのLLM実行（プロンプトテンプレート解決）
│   └── validator.ts      # フレームワーク内整合性チェック
├── frameworks/           # フレームワーク定義
│   ├── vpc.ts
│   ├── lean-canvas.ts
│   ├── persona.ts
│   └── ...               # 受講生・コントリビューターが追加
├── edges/                # エッジ定義
│   ├── default-journey.ts
│   └── ...               # 受講生・コントリビューターが追加
├── app/                  # Next.js App Router
│   ├── journey/[id]/
│   │   ├── [frameworkId]/   # フレームワーク表示・編集・LLM実行
│   │   └── graph/           # ジャーニー全体のグラフ可視化
│   └── admin/
├── components/
│   ├── layouts/
│   │   ├── GridLayout.tsx
│   │   ├── TwoBlockLayout.tsx
│   │   └── ColumnLayout.tsx
│   └── graph/
│       └── GraphViewer.tsx  # ノード・エッジの可視化
└── lib/
    ├── ai/
    │   └── prompts/         # プロンプトテンプレート（外部ファイル管理）
    └── session.ts
```

---

## データモデル

```prisma
model User {
  id        String    @id
  name      String
  password  String
  isAdmin   Boolean   @default(false)
  journeys  Journey[]
  createdAt DateTime  @default(now())
}

model Journey {
  id        String        @id @default(cuid())
  userId    String
  user      User          @relation(fields: [userId], references: [id])
  title     String
  freeText  String?
  nodes     JourneyNode[]
  createdAt DateTime      @default(now())
  updatedAt DateTime      @updatedAt
}

model JourneyNode {
  id          String   @id @default(cuid())
  journeyId   String
  journey     Journey  @relation(fields: [journeyId], references: [id])
  frameworkId String   // どのフレームワークか（frameworks/ の id と対応）
  fields      Json     // フィールドの値 { fieldId: value }
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

---

## 認証・ユーザー管理

- iron-session による管理者一括発行方式
- 管理者が `/admin` でユーザー名リストを入力 → ID/パスワード自動生成 → CSV ダウンロード
- 演習終了後にアカウント一括削除可能

---

## インフラ（AWS）

App Runner + Aurora Serverless v2 による低コスト構成。演習期間中のみ起動する運用で月数百円〜。

---

## OSSとしての公開

- リポジトリ名：`hypoflow`
- ライセンス：MIT
- 歓迎するコントリビューション：
  - `frameworks/` への新フレームワーク定義の追加
  - `edges/` への新エッジ定義の追加
  - 新しいレイアウトプリセットの追加
  - 多言語対応（英語・ベンガル語）

---

## Claude Codeへの初回指示

```
hypoflow という新規Next.jsプロジェクトをゼロから作成してください。
SPEC.mdに全仕様が記載されています。

実装順序：
1. プロジェクト初期化（Next.js 14 + TypeScript + Tailwind + Prisma + SQLite）
2. 認証（iron-session + 管理者一括発行）
3. DBスキーマ（JourneyNode中心の設計）
4. engine/graph.ts — ノード・エッジの定義と依存解決
5. engine/runner.ts — プロンプトテンプレート解決 + LLM実行
6. 組み込みフレームワーク定義（vpc.ts, lean-canvas.ts, persona.ts）
7. 組み込みエッジ定義（default-journey.ts）
8. レイアウトコンポーネント（GridLayout, TwoBlockLayout, ColumnLayout）
9. ジャーニー画面（フレームワーク編集 + エッジ実行）

プロンプトは lib/ai/prompts/ に外部ファイルとして管理してください。
```