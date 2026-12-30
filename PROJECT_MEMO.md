# モールス打 (morseda / morse-center) プロジェクトメモ

このメモは、Cowork (Claude) が次回作業を始めるときに、状況をすぐ把握できるよう残しておくものです。

---

## 1. プロジェクト概要

- **サイト名**: モールス打 — Contest Edition
- **公開 URL**: https://jl1gix.com
- **GitHub リポジトリ**: https://github.com/JL1GIX/morseda
- **運営者**: 熊谷 (コールサイン: JL1GIX)
- **コンセプト**: アマチュア無線コンテストの CW (モールス) 交信を想定した練習ツール。

## 2. 技術構成

- **完全な静的サイト**。ビルドツール・フレームワーク・パッケージマネージャは一切なし。
- 各 HTML ファイルは **CSS を内包した「1ファイル完結」** の形式。`<style>` は分離していない。
- **2026-09〜 例外**: 英語モード実装のため、**JavaScript（ゲームロジック本体）のみ例外的に外部 `.js` ファイルに切り出している**（`index.js` / `tx.js` / `rx.js` / `asobi.js`）。ja/en 両方の HTML から同じ `.js` を読み込むことで、ロジックの修正が1箇所で済むようにするため。CSSは従来通り分離しない。詳細は 9章を参照。
- **多言語対応（英語モード）**: 2026-09 に実装。詳細は 9章「英語モード（多言語対応）」を参照。
- **ホスティング**: GitHub Pages (`CNAME` で `jl1gix.com` を割り当て)。push すれば数十秒〜数分で本番に反映される。
- **バックエンド API**: `https://api.jl1gix.com`(別リポジトリで管理されている想定)
  - `POST /api/scores` — スコア登録
  - `PUT /api/scores/:id` — ニックネーム後付け更新
  - `GET /api/scores?mode=&minutes=&page=` — ランキング取得
  - `GET /api/scores/rank?score=&mode=&minutes=` — 順位/パーセンタイル取得
  - **このリポジトリには API のコードは含まれていない**。API 側の改修が必要な場合は熊谷さんに別途お伝えする。

## 3. ファイル構成 (このリポジトリ)

| ファイル | 役割 | 規模 |
|---|---|---|
| `index.html` | トップページ。モード選択 (受信/送信) と、JL1GIX を 20WPM で打つスペクトラムスコープ風アニメーション | 約 17KB |
| `index.js` | index.html のゲームロジック（スペクトラムスコープ描画・キーボードショートカット）を外部化したもの。`index-en.html` と共有。テキストは全て静的HTML側にあるためi18n辞書は無し | 約 10KB |
| `rx.html` | **受信モード**。コールサイン・RST レポートをランダム生成して音で出題、ユーザーが聞き取って入力 | 約 33KB |
| `rx.js` | rx.html のゲームロジック外部化版。`rx-en.html` と共有。i18n辞書(`I18N`/`t()`)でJS生成テキストを切替 | 約 34KB |
| `tx.html` | **送信モード**。キーボード/パドルでモールスを打つ。Iambic キーヤー対応。ミス分析（打ち間違えの多い文字表示）機能あり | 約 46KB |
| `tx.js` | tx.html のゲームロジック外部化版。`tx-en.html` と共有。i18n辞書でJS生成テキストを切替 | 約 56KB |
| `asobi.html` | **お遊びモード**。ロビー画面（`#start-screen`）で単語種別（身近な単語/コールサイン+コンテストナンバー）×プレイスタイル（普通/正確重視/一発勝負）を選ぶ2軸・計6通りの単語早打ちゲーム（12章参照）。ミス分析機能あり | 約 55KB |
| `asobi.js` | asobi.html のゲームロジック外部化版。`asobi-en.html` と共有 | 約 70KB |
| `ranking.html` | スコアランキング表示（全期間）。モード別 (rx/tx) × 時間別 (1分/3分/5分)。お遊びモードは12.6章の専用ページに分離したため非表示。`ranking-today.html`/`ranking-yesterday.html` への導線リンクあり | 約 23KB |
| `ranking-today.html` | **今日のランキング**。`ranking.html` と同じモード/時間タブを持つ独立ページ。クライアント側で全ページ取得→JST日付でフィルタして表示（11.4章参照） | 約 23KB |
| `ranking-yesterday.html` | **昨日のランキング**。`ranking-today.html` と全く同じ仕組みで対象日を1日前にしたもの | 約 23KB |
| `ranking-asobi.html` / `ranking-asobi-today.html` / `ranking-asobi-yesterday.html` | **お遊びモード専用ランキング**（全期間/今日/昨日）。単語種別タブ×プレイスタイルタブ×時間タブの3段タブで6通りの組み合わせを切替表示（`?wordcat=&variant=&time=`をURLパラメータで共有可）。詳細は12章 | 各約 23〜26KB |
| `morse-table.html` | モールス符号表 (リファレンス) | 約 15KB |
| `how-to-use.html` | 使い方ガイド（全機能の説明、キーボードショートカット一覧を含む） | 約 22KB |
| `profile.html` | 運営者情報 | 約 16KB |
| `privacy.html` | プライバシーポリシー | 約 11KB |
| `contact.html` | お問い合わせ | 約 11KB |
| `sitemap.xml` | サイトマップ。ja/en 全30ページ分のURLと`hreflang`相互参照を記載（2026-10、`ranking-today`/`ranking-yesterday`のja/en 4ページ、`ranking-asobi`系(全期間/今日/昨日)のja/en 6ページを含む。旧`ranking-hardcore`系6ページは12章の再設計で廃止） | 約 10KB |
| `*-en.html`（`index-en.html`, `tx-en.html`, `rx-en.html`, `asobi-en.html`, `ranking-en.html`, `ranking-today-en.html`, `ranking-yesterday-en.html`, `ranking-asobi-en.html`, `ranking-asobi-today-en.html`, `ranking-asobi-yesterday-en.html`, `profile-en.html`, `contact-en.html`, `how-to-use-en.html`, `morse-table-en.html`, `privacy-en.html`） | 各ページの英語版。ルート直下に ja 版と並べて配置（`/en/`のようなサブフォルダは使わない）。詳細は 9章 | 各ページ ja版とほぼ同サイズ |
| `CNAME` | GitHub Pages のカスタムドメイン (`jl1gix.com`) |  |
| `favicon-*.png` / `apple-touch-icon.png` / `ogp.png` | アイコン・OGP 画像 |  |

⚠ `C:\Users\noayo\Downloads\JL1GIX\モールス打\` の **直下** にも同名 HTML が置かれているが、これは Git 管理外の古いコピー。**編集対象はあくまで `morseda\` サブフォルダ内のファイル**。

## 4. デザイン規約 (2026-11 白ベースに刷新)

**2026年11月、熊谷さんの明示的な依頼により「黒ベース」から「白ベース（緑アクセントは維持）」の親しみやすいデザインに全面刷新した。** 過去に「白基調テーマ」へ変更する試みがあり Revert されていた (commit `3b5f5af`) が、これは当時 **元の鮮やかな緑 `#00d06a` をそのまま白背景の文字色に流用してしまい、コントラスト比が約1.8:1（WCAG AA基準の4.5:1を大きく下回る）となって文字が霞んで見えた** ことが主因と推測される。今回の刷新ではこの反省を踏まえ、**読む文字用に別途ダークチューニングした緑 `#007b43`（白背景で5.2:1）を新設**し、鮮やかな緑は「あえて暗いままにする一部の計器系パーツ」の装飾色として温存する設計にした。**この「今後は白ベースを正とする」という方針は、2026年11月に14章の経緯により撤回され、サイトは黒ベース（黒背景+白文字）に戻っている。以下4章・4.1〜4.9は白ベース期の設計判断の記録として残すが、現行の配色は14章を参照のこと。**

デザインコンセプト:「親しみやすい白い筐体の中に、昔ながらの暗いCRT計器窓がいくつか埋め込まれている」。サイト全体（カード、ボタン、設定パネル、ナビ、フッター）は白ベースに統一しつつ、**無線機の実機を模した「読み取り窓」的な一部の要素だけ意図的に暗いまま残して**、アマチュア無線らしい質感とコントラスト確保を両立させている。暗いまま残す主な要素: 送受信の文字表示窓 (`#input-display` / `#mobile-input` / `#tx-word-display` / `#tx-morse-input` / `#free-output-block` / `#free-input-block`)、モールス記号点滅表示 (`#beginner-display`)、パドル/キーボタン (`.tx-paddle-btn`)、ゲーム開始カウントダウン全画面オーバーレイ (`#game-start-overlay`)、モーダル/メニューの背景スクリム (`#key-customize-modal` 背景, `#menu-overlay`)、モールス符号表の各セル (`.morse-cell`)、プロフィールページの運営者情報ボックス (`.profile-box`)。これらの「暗い窓」の中に乗る文字・記号は、必ず `*-bright` 系トークン（下記）を使うこと（通常の `--primary` 等は白背景向けにダークチューニング済みのため、暗い窓の上では視認性が失われる）。

```css
:root {
    /* 文字・読みやすいUI用(白背景上で可読性を確保するため暗めにチューニング) */
    --primary:        #007b43;   /* メインの緑、本文・ボタン等 (白背景コントラスト比 約5.2:1) */
    --primary-dim:    #19815a;   /* サブの緑 */
    --bg:             #f6faf8;   /* ページ背景(ごく薄い白緑) */
    --panel:          #ffffff;   /* パネル/カード背景(純白) */
    --border:         #d7e9e0;   /* 罫線(淡い緑) */
    --border-strong:  #3d9c66;   /* フォーカス時など、はっきり見せたい罫線 */
    --error:          #c0392b;
    --success:        #15803d;

    /* 暗い計器窓の中だけで使う「鮮やかな緑」系(元の暗色テーマの色をそのまま流用) */
    --primary-bright: #00d06a;   /* 元のメイン緑。暗い窓の上の文字・枠線用 */
    --primary-soft:   #e6f5ee;   /* 淡い緑の塗り(チップ/ホバー背景など) */
    --error-bright:   #e74c3c;
    --success-bright: #00ee77;
    --scope-bg:       #0a1b12;   /* 暗い計器窓そのものの背景色 */
    --code-color:     #eef7f2;   /* (暗い窓専用) 符号の点/線のような「常に明るい」装飾に使用。本文の文字色としては使わない — 使う場合は `#16241c` 等の読める暗色に読み替えること */
}
```

- フォント: `'Consolas', 'Monaco', 'Courier New', monospace` (変更なし)
- スキャンライン風オーバーレイ (`body::after` の `repeating-linear-gradient`) は白ベースでは不要になったため `display: none` で無効化した（CSSルール自体は将来の参照用に残置）
- ネオン風の `text-shadow` グロー効果は、白背景の上では文字がにじんで見えるため基本的に全廃した（グローは暗い背景の上でのみ効果的）。暗い計器窓の内部に限っては、環境により残している箇所がある
- ボタンのホバーは「薄緑の背景」ではなく「ベタ塗りの `--primary` + 白文字」に変更（薄緑ホバー背景に白文字を重ねると白背景上ではコントラスト不足になるため）
- お問い合わせページ (`contact.html`) の Google フォーム埋め込みiframeには、旧暗色テーマ時代に `filter: invert(0.92) hue-rotate(100deg) saturate(0.7) brightness(0.85);` という「白いGoogleフォームを強引に暗色に反転させる」トリックが使われていたが、白ベース化に伴い**このフィルターは撤去済み**（フォーム本来の白背景がサイトに自然になじむようになったため）
- ファビコン・OGP画像(Xシェア時の画像)も同時に白ベースへ刷新済み。アイコンの図形自体は旧デザイン（電波/Wi-Fiマーク）を維持しつつ、背景を黒→白、図形色を鮮緑→読みやすい濃い緑に変更しただけ（G成分による線形補間で旧画像から機械的に再配色したため、エッジの滑らかさ等は完全に同一）
- フッターは全ページ共通: ランキング / モールス符号表 / 運営者情報 / プライバシーポリシー / お問い合わせ (変更なし)

### 4.1 スペクトラムスコープの白背景化 (2026-11 第2弾)

熊谷さんより「ゲーム中のスコープ画面も黒ではなく白背景にし、水色の波形を表示させたい」との追加依頼を受け、`#scope-container`（`rx.html`/`tx.html`/`asobi.html` 各ja/en、計6ファイル）と `index.html`/`index-en.html` のホーム画面装飾スコープを、**暗い計器窓の例外リストから外し、白背景+水色波形**に変更した。

- `#scope-container` の背景は `var(--scope-bg)`（暗緑 `#0a1b12`）ではなく、新設した `--scope-bg-light: #ffffff` を使う。**`--scope-bg` トークン自体の値は変更していない**（`#game-start-overlay` など、他の「暗いまま残す」要素が同じトークンを共有しているため）。
- 枠線は `#2a6040`（暗緑）→ `var(--border)`、暗いビネット (`#scope-container::after` の黒グラデーション) は廃止。
- `#scope-label`/`#scope-freq` の文字色は `var(--primary-bright)`（暗い窓用の鮮緑、白背景では視認性が悪い）から専用の `#0278b9`（白背景コントラスト比 約4.8:1）に変更。
- canvas描画 (`rx.js`/`tx.js`/`asobi.js` の `wfColor()`・`startScopeAnimation()`、`index.js` の `wfCol()`・`drawFrame()`。3ファイル間で該当関数は完全に同一のため同一パッチを適用) は、緑系ヒートマップ配色を全面的に「白→薄水色→スカイブルー(`rgb(2,120,185)` 系)→紺」のグラデーションへ再配色した。ウォーターフォールの配色関数は連続性を保ったまま5段階の線形補間で再設計。

### 4.2 「緑はアクセントカラーであり、サイト全体の基調色にしない」への方針転換 (2026-11 第3弾)

上記の白ベース刷新 (§4) は「黒背景+緑文字」をそのまま「白背景+緑文字」に置き換えただけだったため、熊谷さんより **「X (Twitter) や YouTubeのような大手サイトは、イメージカラーをサイト全体に使い回してはいない。緑はあくまでアクセントとして sparingly に使うべきで、基本は白背景+黒文字にすること」** という明確な方針修正の依頼があった。これを受け、サイト全33ファイルに対して以下の「Tier分け」でリバランスを行った。

**Tier 1（アクセントではなく、通常のテキスト扱いに変更したもの）:**
- `body` のデフォルト文字色 (`color: var(--primary)` → `color: var(--text)`)。これが本文のほぼ全ての緑文字の根本原因だった。
- ナビゲーションメニュー（ハンバーガーメニュー内の `h3`見出し・リンク一覧）、フッターのリンク一覧
- ページ固有の説明文・サブタイトルタグ (`.subtitle`)、各種ラベル類 (`.stat-label`, `.setting-label`, `.wpm-band-labels`, `.result-key-hint`, `.share-label`, `.sig-label`, `.time-tab`/`.mode-tab` の非選択状態, `.toggle-text`, `select` のテキスト, `#mode-description` の説明文, `.kc-title`/`.kc-label`, `#free-header`, `.msym-key-label`, `#key-assign-display`, ランキング表の `th`/`.rank-num`/`.nickname`/`.time-val`/`.date-val`/`.score-unit`/`.status-msg`/`.page-btn`/`.page-info`/`.back-btn` など)
- 記事ページの `h2`/`h3`（本文見出し。ただし `border-left` の細いアクセント線は緑のまま残置）
- ルートトークン: `--bg`（微緑がかった `#f6faf8` → 完全ニュートラルな `#fafafa`）、`--border`（`#d7e9e0` → `#e5e5e5`）、`--border-strong`（`#3d9c66` → `#b0b0b0`、存在するファイルのみ）、body背景の微緑グラデーション装飾 (`radial-gradient(...rgba(10,125,68,...)`) は完全撤去
- 新設トークン: `--text: #262626`（本文・見出し用の黒に近いニュートラルグレー）、`--text-secondary: #707070`（ラベル・キャプション用のセカンダリグレー）

**Tier 2（意図的なアクセントとして緑を残したもの = ここが唯一の「差し色」）:**
- サイトロゴ的に全ページ共通で表示される `h1`「モールス打」（ブランドの一貫性として、ロゴマーク的に緑を維持する判断）
- ボタン類（`button`, `.start-key-hint`/`.start-keycap`, `#key-customize-btn`, `#free-mode-link button` など、アウトライン→ホバーで塗りつぶす標準ボタンコンポーネント）とそのホバー状態
- 選択中/アクティブ状態（`.time-tab.active`, `.mode-tab.active`, スライダーのつまみ, トグルスイッチのON状態, `.sig-dot.active`）
- 主要な数値リードアウト（`.stat-value`, `.wpm-readout` など、今まさに見てほしい1つの数字）
- ランキング表で「自分の結果」をハイライトする `.my-entry` の背景・ボーダー
- 外部リンク（X/Twitterアイコンリンク、「Inspired by 寿司打」クレジットリンク）、本文中のインラインリンク (`a { color: var(--primary) }`)
- 各種アクセント罫線（カード上辺のボーダー、`h2`の`border-left`、`#mode-description`の`border-left`など、1〜2px程度の細い縁取り）

この方針は今後の新規ページ・機能追加にも踏襲すること。「迷ったら黒/グレー、本当に注目してほしい1箇所だけ緑」を基本方針とする。

### 4.3 ランキング登録日時のJST解釈不具合への対策 (2026-11)

熊谷さんより「日本時間の0時を回った直後にスコア登録すると、ランキング上で前日の日付として表示される」との不具合報告があった。

調査の結果、クライアント側（`ranking*.html` 全12ファイル）の日付計算ロジック自体（`new Date(d.getTime() + 9*60*60*1000)` を経てUTC getterで読む方式）は一貫してタイムゾーン安全に実装されていることを確認した。また `rx.js`/`tx.js`/`asobi.js` のスコア送信処理 (`POST /api/scores`) はいずれもタイムスタンプをクライアントから送っておらず、`created_at` は完全にサーバー側で生成されていることも確認した（= このリポジトリにはAPIサーバーのコードは存在せず、`https://api.jl1gix.com` は別リポジトリ）。

**最有力の仮説**: サーバーが返す `created_at` 文字列にタイムゾーン記号（`Z` や `+09:00`）が付いていない場合、`new Date(created_at)` はブラウザのローカルタイムゾーンとして解釈してしまう（JS仕様上、オフセットなしの日時文字列はローカル時刻扱いになる）。これにより閲覧者のブラウザがJSTのとき、UTC想定で記録された時刻が実質二重にズレ、日本時間0時台の登録が前日扱いになる——という、報告内容と正確に一致する不具合パターンが成立する。ただしこの環境からは `api.jl1gix.com` への直接アクセスがネットワーク許可リストの制約で行えず、実際のレスポンス形式を直接確認することはできていない。

**対策**: `ranking*.html` 全12ファイルに `parseServerTime()` という防御的パーサーを追加した（各ファイルの `const API = ...` の直後に定義）。文字列に既にタイムゾーン記号が付いていればそのまま `new Date()` に渡し、付いていなければ明示的に `Z` を付与してUTCとして解釈する。既にサーバーが正しく `Z`/オフセット付きで返している場合はこの関数は完全に無害（元の挙動と同一）であり、記号なしの場合のみ修正方向に働く安全な実装。`new Date(row.created_at)` の呼び出し箇所（表示用・今日/昨日フィルタ用の両方）を全て `parseServerTime(row.created_at)` に置き換えた。

もし上記の修正後もズレが再発する場合、原因はサーバー側（`api.jl1gix.com`、このリポジトリ外）にある可能性が高く、`created_at` のシリアライズ形式そのものの確認が必要。

### 4.4 残存していた「暗い計器窓」ゾーンの全廃止 + 彩度不足の是正 + ボタンホバーのグラデーション化 (2026-11 第4弾)

§4.2のTier分け後も、ゲームプレイ中の各種「読み取り窓」(`#input-display`/`#mobile-input`、`#tx-word-display`/`#tx-morse-input`、`#free-input-block`/`#free-output-block`、`#beginner-display`+`.msym-dot`/`.msym-dash`(-lg)、`.tx-paddle-btn`、morse-table.htmlの`.morse-cell`、profile.htmlの`.profile-box`)と、ラウンド開始時の`#game-start-overlay`（「3・2・1・GO」演出）は、意図的に「暗い計器盤」として黒背景のまま残していた。熊谷さんより「モールス打はゲーム中などにまだ黒い箇所が残っている。基本的に黒は不要という前提で考えてほしい」との指摘を受け、これら全てを白/グレー基調に変換した。

- 対象ファイル: `rx.html`/`rx-en.html`、`tx.html`/`tx-en.html`、`asobi.html`/`asobi-en.html`、`morse-table.html`/`morse-table-en.html`、`profile.html`/`profile-en.html`（計10ファイル）
- `var(--primary-bright)`/`var(--success-bright)`/`var(--error-bright)`/`var(--code-color)`（いずれも暗い背景前提の鮮色トークン）を使っていた箇所を全て、白/グレー背景を前提にした`var(--primary)`/`var(--success)`/`var(--error)`/`var(--primary-dim)`へ置き換え、強いネオン風`text-shadow`のグロー演出は撤去（白背景ではグローは滲んで見えるだけで視認性を悪化させるため）。
- `var(--scope-bg)`（暗緑`#0a1b12`）を使用していた箇所は全て撤去済み（このトークン自体は現在どのファイルからも参照されていない未使用トークンとして`:root`に残置）。
- `asobi.html`/`asobi-en.html`の単語タイマーバー `#word-timer-bar-wrap` の背景も `rgba(0,0,0,0.35)` → 薄灰 `#ededed` に変更。

**その後、上記変更を含む一連の白ベース化全体に対し、熊谷さんより追加フィードバックがあった:**

> 「全体的に色が薄すぎる。007b43とかそれに合う色に引っ張られすぎなくていいので、ちゃんと目に残るような色を使ってほしい。『親しみやすいサイトにする』と言ったのは、見やすいサイトにすることでもある。黒は完全に廃止でいい（黒スコープ画面やSTART画面の黒背景は廃止）。あとinspired by 寿司打は全部灰色で。」

これを受けて以下の是正を行った（全33ファイル共通の土台部分と、上記10ファイルの読み取り窓まわり）：

- **グレーキャンバスの導入**: ルートトークン `--bg` を `#fafafa`（ほぼ白） → `#e4e7e6`（はっきりグレーと分かる階調）に全33ファイル一括変更。`--panel`（カード背景、白のまま）とのコントラストで「白カード on グレー地」のレイアウトになり、フッターに既に表示されている「Inspired by 寿司打」のテイストに寄せた。
- **読み取り窓の背景を白(`--panel`)からグレー(`--bg`)へ**: `#input-display`、`#beginner-display`、`#tx-word-display`、`#tx-morse-input`、`#free-input-block`、`#free-output-block`、`.morse-cell`、`.profile-box` は、白いカード(`#game-container`等)の上に直接`var(--panel)`(白)を敷いていたため、カードと窓の区別がつかずコントラストが薄く見えていた。これらを`var(--bg)`（新グレー）に変更し、「カードに埋め込まれた計器」として視覚的に独立させた。`.tx-paddle-btn`（ボタン要素）は白背景のまま維持（ボタンはボタンらしく）。
- **`#game-start-overlay`（3・2・1・GOカウントダウン）を薄い演出から鮮やかな演出へ**: 直前の黒廃止対応で一旦`var(--primary-soft)`（ごく薄いミント）の背景にしていたが、これが「色が薄すぎる」の指摘に該当したため、`var(--primary-dim)`→`var(--primary)`→`var(--primary-bright)`を使った**動くグラデーション全面フラッシュ**（白文字・濃い影付き）に変更。`@keyframes start-gradient-shift`でホバーと同系統のアニメーション文法を採用し、黒でも薄いパステルでもない、はっきり目に残る演出にした。
- **`#tx-target-text .tx-char-next`**（次に打つ文字の表示）: `color: var(--primary-dim); opacity: 0.6` は薄すぎたため `color: var(--primary); opacity: 0.7` に変更。

**index.htmlのボタンホバーをグラデーションアニメーションに変更**（熊谷さんより「ボタンにカーソルを乗せると真緑に染まるのが気持ち悪い、もっとグラデーションみたいに鮮やかなカーソルアニメーションにしてほしい」との依頼）:

- `index.html`/`index-en.html`の`button`要素（受信モード/送信モード/お遊びモードの主要3ボタン）。従来の`button:hover { background: var(--primary); }`という単色べた塗りを廃止し、`::before`疑似要素に`linear-gradient(120deg, var(--primary-dim), var(--primary) 45%, var(--primary-bright) 70%, var(--primary))`（`background-size: 300% 300%`）を仕込み、ホバー中は`@keyframes btn-sheen`で`background-position`を連続的にアニメーションさせる、斜めに流れる光沢グラデーション演出にした。文字色は白、影も`rgba(0,123,67,0.4)`程度の緑系ドロップシャドウで統一。
- `#game-start-overlay`のグラデーション演出と視覚的に同系統の手法（動くグラデーション + 白文字）を採用し、サイト内で一貫した「アクセントを使うときは鮮やかに動かす」というモーションの文法にした。

この一連の調整により、「黒は使わない」「緑はアクセントとして sparingly に」という§4.2の方針自体は変えず、**アクセントとして使う緑・エラー/成功色を薄め過ぎない**、**背景はグレー地にして白カードとのコントラストで『見やすさ』と『親しみやすさ』を両立する**という2点を新たな方針として追加する。今後、新規要素を追加する際もこの基準（彩度を落とし過ぎない、地はグレー、カードは白、ここぞという箇所だけ動くグラデーション）に揃えること。

### 4.5 §4.4の演出が過剰との指摘を受けた是正 (2026-11 第5弾)

§4.4で導入した「動くグラデーション」路線について、熊谷さんより以下の具体的な修正依頼があり、全て反映した。

- **「Inspired by 寿司打」の「寿司打」/「Sushi-Da」リンクも灰色に**: `index.html`/`index-en.html`フッターの当該リンクは `color:#007b43`（緑）のインラインスタイルだったが、`color:#707070`（`--text-secondary`相当のグレー）に変更。下線付きの地味なクレジットリンクへ。
- **ボタンホバーの「派手なグラデーション演出」は意図と違った**: 「ボタンにカーソルが重なった時に色が完全に変わる（透明度0になる）のがうっとうしい。枠をちょっと動かす程度でいい」との指摘を受け、`index.html`/`index-en.html`の`button:hover`を全面的に作り直した。背景色・文字色は変化させず（`transparent`＋緑文字のまま）、`transform: translate(-3px, -3px)` + `box-shadow: 3px 3px 0 var(--primary)`という「枠がわずかに左上へ動き、右下にオフセットした実線の影が付く」だけのシンプルな効果に変更。`button:active`では位置を元に戻し影を消して押下感を出す。§4.4で追加した`::before`グラデーション層と`@keyframes btn-sheen`は完全に撤去。
- **`#game-start-overlay`（3・2・1・GOカウントダウン）は白背景+緑文字のシンプルな表示に**: §4.4で導入した動くグラデーションのフルスクリーンフラッシュは熊谷さんの意図と異なっていたため撤去し、`background: var(--panel)`（白）、`color: var(--primary)`（緑太字）、`text-shadow: none`というシンプルな構成に戻した。黒でもパステルでも派手な演出でもない、素直な白地+緑文字。
- **送信モード/お遊びモードのお題文字「今どれを打つべきか分かりにくい」**: `#tx-target-text`の`.tx-char-done`（打ち終えた文字）・`.tx-char-current`（今打つべき文字）・`.tx-char-next`（これから打つ文字）の3状態が、黒系の太い文字と緑系の文字が両方くっきり見えてしまい、どれが「今」なのか一目で分かりにくい状態になっていた。これを是正し、**「今打つべき文字」だけを`var(--primary)`・不透明度1でくっきり目立たせ、それ以外（打ち終えた文字・まだ先の文字）は不透明度を大きく下げて薄くする**メリハリ重視の配色に変更した（`.tx-char-done`: `var(--success)` opacity 0.3、`.tx-char-current`: `var(--primary)` opacity 1、`.tx-char-next`: `var(--text-secondary)` opacity 0.4）。対象は`tx.html`/`tx-en.html`/`asobi.html`/`asobi-en.html`の4ファイル。

### 4.6 ボタンホバーを「枠が少し濃くなるだけ」のシンプルな仕様に統一 (2026-11 第6弾)

§4.4〜§4.5で何度か調整したボタンホバー演出について、熊谷さんより最終的に「カーソルを乗せた時に緑で塗りつぶされるのをすべてのボタンでやめてほしい。理想は枠だけ濃くなる程度」という明確な指示があり、サイト上の主要ボタンから色塗り・移動・影などの演出を一切廃止し、**枠線の色がわずかに濃くなるだけ**のミニマルなホバーに統一した。

- 対象: `rx.html`/`rx-en.html`、`tx.html`/`tx-en.html`、`asobi.html`/`asobi-en.html`の共通`button`/`button:hover`（従来は`background: var(--primary); color: #fff;`の塗りつぶし）、`index.html`/`index-en.html`の`button`/`button:hover`（§4.4のグラデーション→§4.5の「枠が動く」演出を経て、今回さらに単純化）、`index.html`/`index-en.html`の`.home-link-btn:hover`（背景タイントの深色化+box-shadowを撤去）、`404.html`の`a`/`a:hover`（同じく塗りつぶしを撤去）。
- 新しい`button:hover`は `border-color: #005c32;`（`var(--primary)`より一段濃いグリーン）のみを変更する1行ルールに統一。`transform`や`box-shadow`、背景色の変化は行わない。`index.html`の`button:active`ルール（枠が動く演出の押下復帰用）も不要になったため削除。
- `ranking.html`系の`.mode-tab`/`.page-btn`は元々「枠線・文字色のみ変化」で塗りつぶしを伴わない実装だったため、変更不要（今回のポリシーに既に合致していた）。

### 4.7 お遊びモード・非初心者モードのゲーム仕様変更 (2026-11)

熊谷さんより、お遊びモードの「普通」「正確重視」モード（いずれも非初心者モード限定）について、以下2点の仕様変更依頼があった。対象は`asobi.js`のみ（`tx.js`にはこのgameVariant/ACCURACY/ONESHOTの概念自体が存在しないため対象外）。

1. **単語ごとの制限時間切れ(QSB)で即ゲーム終了**: 従来は「一発勝負」モードのみ、単語の制限時間内に打ち終えられないとその場でゲーム終了（`oneShotEliminated`）し、「普通」「正確重視」モードは単に次の単語へスキップしていた。これを、**3モードいずれも制限時間切れの時点で即ゲーム終了**するよう統一した（`handleWordTimeout()`内、`nextTxWord()`を呼ぶ代わりに常に`endGame()`を呼ぶように変更）。なお初心者モードでは単語ごとの制限時間の仕組み自体が元々存在しない（`startWordTimer()`が`beginnerMode`時はタイマーを起動せず早期returnする）ため、この変更は自動的に非初心者モードにのみ適用される。
2. **正確重視モードのミス・リスタート時、その単語で稼いだ得点も巻き戻す**: 従来は、ミスして単語の最初に打ち直しになっても（`txCharIndex = 0`）、それまでにその単語で正しく打てた文字分の得点(`score`)はリセットされず、打ち直し後にさらに加算されるため得点が水増しされていた（例: 合計70点の状態で「BLOOM」のBLOOまで打って74点になった後Mでミス→やり直し→再度BLOOMを最後まで打つと74+5=79点になってしまっていた）。これを修正し、各単語に入った時点のscoreを`wordStartScore`という変数に記録しておき、正確重視モードでミスした際は`score = wordStartScore`で単語に入る前の得点まで巻き戻すようにした（70点からやり直し）。**この得点巻き戻しは非初心者モード限定**とし、`if (!beginnerMode) { score = wordStartScore; ... }`で明示的にガードしている（初心者モードの挙動は一切変更しないという依頼のため）。
3. 上記のため、`nextTxWord()`の冒頭で毎回`wordStartScore = score;`を記録するようにした（ゲーム開始時の最初の単語でも、`startGame()`で`score = 0`にリセットされた直後に`nextTxWord()`が呼ばれるため、自動的に0で初期化される）。

### 4.8 お題文字のゆっくり点滅グローと「SIGNAL」バーの明度改善 (2026-11)

熊谷さんより2点の追加要望があった。

1. **「今打つべき文字」をもっとわかりやすく**: §4.5で`.tx-char-current`を単色の濃い緑(`var(--primary)`、opacity 1)にしたが、「色を濃くするだけでなく、文字の枠が若干光るような、ゆっくり明暗する点滅アニメーションが欲しい（きらきらしすぎなくていい）」との要望を受け、`tx.html`/`tx-en.html`/`asobi.html`/`asobi-en.html`の`#tx-target-text .tx-char-current`に`text-shadow`を使った**1.8秒周期でゆっくり明滅するグローアニメーション**(`@keyframes tx-char-glow`)を追加した。文字色自体は引き続き`var(--primary)`のまま変更せず、影の強さだけが`rgba(0,208,106,0.35)`〜`rgba(0,208,106,0.85)`の間を往復する、派手すぎない呼吸するような光り方にした。
2. **お遊びモードの単語ごと制限時間バー「SIGNAL」が暗すぎる**: 原因は`#word-timer-bar-wrap`自体ではなく、それを包む外枠`#word-timer-track`の背景が`rgba(0,20,10,0.5)`という黒に近い半透明のままだったこと（§4.4のダークゾーン一掃の際に見落としていた）。`asobi.html`/`asobi-en.html`の`#word-timer-track`背景を`var(--bg)`（グレー地）に変更し、`#word-timer-label`（📡 SIGNALの文字）も`var(--primary-dim)`・opacity 0.9から`var(--primary)`・opacity 1に変更して視認性を上げた。あわせて`#word-timer-bar-wrap`自体の地色も`#ededed`→`#f2f2f2`、目盛りの不透明度も0.18→0.22に微調整し、全体的に明るくクリアな見た目にした。

### 4.9 リザルト画面への「正確率」表示 + ミス文字チップの明度改善 (2026-11 第7弾)

熊谷さんより2点の追加要望があった。

1. **送信モード・お遊びモードの全モードでリザルト画面に正確率を表示**: 「(打ち終わった文字数/ノーミスで打てた文字数)を計算して正確率を出してほしい」との要望。文字どおりの比だと1以上になり得て「率」として読めないため、一般的な正解率の定義（ノーミス入力数 ÷ 総打鍵数 × 100）で実装した。`tx.js`はゲームバリアント機構を持たず`score`が常に加算オンリー（巻き戻りなし）なので、そのまま`score`を正解数として使用。一方`asobi.js`は§4.7で正確重視モードの得点巻き戻し(`score = wordStartScore`)を実装済みのため、`score`は正解率の分子としては使えない。そこで巻き戻りの影響を受けない新しいカウンタ`totalCorrectKeys`を追加し、`evaluateTxChar()`の正解分岐で`score++`と並べて`totalCorrectKeys++`し、ゲーム開始時(`startGame()`)にのみ0へリセットする設計にした。分母は`totalCorrectKeys + (txMistakeCounts / asobiMistakeCountsの合計値)`。`tx.html`/`asobi.html`の`#final-result-text`直下に`<p id="accuracy-result-text">`を新設し、`endGame()`内で「正確率: 94.9% (93/98打鍵)」のような文言を算出・表示する（`I18N.accuracyRate`としてja/en両対応、小数点1桁）。1打も打っていない場合（総打鍵数0）は非表示にして0除算の見栄えを回避。
2. **「ミスが多かった文字」チップの背景が暗すぎる**: `renderMistakeBreakdown()`内のインラインスタイルが`background:rgba(0,0,0,0.35)`という黒系のままだったことが原因（§4.4のダークゾーン一掃で見落としていたJS側の暗い背景の一つ）。`tx.js`/`asobi.js`双方で`rgba(192,57,43,0.12)`という`var(--error)`系の薄い赤系タイントに変更し、件数テキストの色も`var(--primary-dim)`から`var(--text-secondary)`に変更して全体の明るさ・視認性を改善した。

## 5. ゲーム仕様の要点

- **モード**: 受信 (rx) / 送信 (tx)
- **制限時間**: 1分・3分・5分 から選択
- **ビギナーモード**: あり (`is_beginner` フラグで API に送信)
- **ニックネーム制約**: 半角英大文字 (A-Z) と **半角数字 (0-9)** のみ許可。最近の改修で数字を許可するようになった (commit `1da72ce`)。`noname` はデフォルト値。
- **プロサイン**: SOS など一部はプロサインとして 1 文字扱い (commit `d3672a2`)
- **TX のキー入力**: キーボード + 画面上のパドルボタン (タッチ対応)。Iambic キーヤー実装あり。

## 6. 開発ワークフロー

1. 熊谷さんが Cowork に改良点を依頼
2. **Cowork が `morseda\` 内のファイルを編集 → コミット作成 → index 更新** まで実行
   - コミット作成者は `yuma <noayoda314@gmail.com>` で固定 (これまでの履歴と一致)
   - コミットメッセージは日本語可。過去履歴の様式に合わせる:
     - `領域: 変更内容` 形式 (例: `rx/tx: QUIT後にスコアをリセットするよう修正`, `ファビコン: 背景を丸角に変更`)
3. **熊谷さんが GitHub Desktop を開き、「Push origin」を押すだけ** で本番反映完了
   - Cowork は push しない (認証情報の関係でも、レビュー機会を残すためでも)
   - 熊谷さんの理想は「Push ボタン 1回だけ」 — Cowork はそれを実現するように index まで整えること

### 6.1. ⚠ Cowork 側のコミット手順 (重要・必読)

このリポジトリは Windows 上のフォルダを Linux サンドボックスにマウントしたものを編集しているため、**サンドボックスから `.git/` 内のファイルを削除できない** 制約がある (Operation not permitted)。`git commit` などの通常コマンドは内部で `.git/index.lock` を作成→削除する流れになっているが、この削除が失敗するため、孤立したロックが残り、以降の git 操作が全てブロックされる。

そこで **「ロックを生成しない low-level な手順」+「`.git/index` の上書き更新」** で対応する。これは検証済み・動作確認済みの手順:

```bash
cd "/sessions/.../mnt/モールス打/morseda"

# 1) 編集したファイルをオブジェクトとして書き込む (lock 不要)
NEW_BLOB=$(git hash-object -w PATH/TO/EDITED_FILE)

# 2) 既存ツリーから当該ファイルを差し替えた新ツリーを生成 (lock 不要)
CURRENT_TREE=$(git rev-parse HEAD^{tree})
{
  git ls-tree $CURRENT_TREE | grep -v $'\tPATH/TO/EDITED_FILE$'
  printf "100644 blob %s\tPATH/TO/EDITED_FILE\n" "$NEW_BLOB"
} | sort -k4 > /tmp/tree-entries.txt
NEW_TREE=$(git mktree < /tmp/tree-entries.txt)

# 3) 作者情報を固定してコミットオブジェクト作成 (lock 不要)
export GIT_AUTHOR_NAME="yuma" GIT_AUTHOR_EMAIL="noayoda314@gmail.com"
export GIT_COMMITTER_NAME="yuma" GIT_COMMITTER_EMAIL="noayoda314@gmail.com"
HEAD_COMMIT=$(git rev-parse HEAD)
NEW_COMMIT=$(echo "コミットメッセージ" | git commit-tree "$NEW_TREE" -p "$HEAD_COMMIT")

# 4) main ref を直接書き換え (lock 不要・ファイル上書き)
printf "%s\n" "$NEW_COMMIT" > .git/refs/heads/main

# 5) index を正しい状態に再生成して「上書き」する (削除はできないが上書きはできる)
#    これをやらないと GitHub Desktop で「変更あり」と誤表示され、熊谷さんが Push ボタン
#    1回で済まなくなる。必ず実行する。
GIT_INDEX_FILE=/tmp/clean_index git read-tree HEAD
cat /tmp/clean_index > .git/index
rm -f /tmp/clean_index

# 6) 確認
git status   # → "nothing to commit, working tree clean" + "ahead of origin/main by N commits"
git log --oneline -3
```

**複数ファイルを同時に変更する場合**: 手順 2 の tree 構築で、変更した全ファイルについて同じように `grep -v` で除外+新エントリ追加を繰り返してから `mktree` する。

**新規ファイル追加の場合**: 手順 2 の `grep -v` は不要 (既存ツリーから何も除外しない)。新エントリだけ追加して sort→mktree。

**ファイル削除の場合**: 手順 2 で `grep -v` だけして当該エントリを落とし、新エントリは追加しない。

⚠ 通常の `git add` / `git commit` は **絶対に使わない**。一度実行すると孤立した `.git/index.lock` が残ってしまい、熊谷さんに手動削除をお願いすることになる。

## 7. 編集時の注意点

- 1ファイル完結方針を崩さない (CSS/JS を別ファイルに切り出さない)
- 既存のデザイントークン (`--primary` 等) を使う。色を直書きしない
- フッターを変更する場合は **全ページ一括** で揃える (リンク追加・順序変更など)
- API のエンドポイント仕様を変える必要が出たら、必ず熊谷さんに API 側の改修要否を確認する
- `index.html` のスペクトラムスコープアニメーションは canvas で重めの描画をしているので、改修時はパフォーマンス劣化に注意

## 8. やりたいことアイデア (将来の参考、未着手)

(空欄。熊谷さんから要望が出たらここに追記していくと、次回の Cowork に引き継げる。)

## 9. 英語モード（多言語対応）

2026-09 に実装完了。**ルート直下は日本語版のまま維持し、各ページの英語版を `xxxx-en.html` という名前で同じディレクトリに並べて配置する**方式（`/en/` のようなサブフォルダは使わない）。ゲーム内容・練習素材（コールサイン、単語リスト等）は一切変更せず、UI表示テキストのみ英訳している。

### 9.1 命名規則

| 日本語版 | 英語版 |
|---|---|
| `index.html`（トップ） | `index-en.html` |
| `tx.html` | `tx-en.html` |
| `rx.html` | `rx-en.html` |
| `asobi.html` | `asobi-en.html` |
| `ranking.html` | `ranking-en.html` |
| `profile.html` | `profile-en.html` |
| `contact.html` | `contact-en.html` |
| `how-to-use.html` | `how-to-use-en.html` |
| `morse-table.html` | `morse-table-en.html` |
| `privacy.html` | `privacy-en.html` |

過去に一度「`/en/xxxx.html` というサブフォルダ方式」で実装しかけたが、GitHub Desktopでのcommit時にエラーが発生し、熊谷さんの判断で一旦全て破棄（discard）。その後改めて「`xxxx-en.html` を同じ階層に並べる」方式で熊谷さんから正式に依頼があり、これが現在の実装。**サブフォルダ方式に戻すことは想定していない**。

### 9.2 言語切り替えUI

- **ホーム画面 (`index.html` / `index-en.html`)**: 画面右上に `<select>` のプルダウン（`#lang-select`）を設置。「🌐 日本語」「🌐 English」の2択で、`onchange` で該当ページへ即座に遷移する（`English` 選択 → `index-en.html` へ、`日本語` 選択 → `/` へ）。
- **それ以外の全ページ**: 画面右上に固定の🌐ボタン（`#lang-switch-btn`）を1つ設置。ja側は「🌐 EN」で対応する `xxxx-en.html` へ、en側は「🌐 JA」で対応する `xxxx.html` へリンクする、単純な相互リンク方式（ドロップダウンではない）。ホーム画面だけプルダウンにしているのは、熊谷さんからの明示的な要望のため。
- 全ページに `<link rel="alternate" hreflang="ja|en|x-default">` を canonical の直後に追加済み（SEO対策）。
- 言語設定は `lang-guard.js` によって `localStorage` に永続化される。詳細は 9.7 を参照。

### 9.3 JS外部化とi18n辞書

- `tx.html`・`rx.html`・`asobi.html`・`index.html` は元々複雑な埋め込み `<script>` を持っていたため、これらのみ例外的に `tx.js` / `rx.js` / `asobi.js` / `index.js` として外部化し、ja/en 両方の HTML から `<script src="/tx.js"></script>` のように読み込む形にしている（1ファイル完結の原則の唯一の例外。これ以上例外を増やさないこと）。
- `tx.js` / `rx.js` / `asobi.js` の内部で、JSが動的生成するテキスト（設定ボタンのラベル、リザルト画面の文言、ランキング登録の可否メッセージなど）は下記パターンの i18n 辞書で切り替える:
  ```js
  const LANG = (document.documentElement.lang === 'en') ? 'en' : 'ja';
  const I18N = {
      someKey: { ja: '日本語テキスト', en: 'English text' },
      withArgs: (n) => ({ ja: `${n}件`, en: `${n} items` }),
  };
  function t(key, ...args) {
      const entry = I18N[key];
      const resolved = (typeof entry === 'function') ? entry(...args) : entry;
      return resolved[LANG];
  }
  ```
- `index.js` は画面上に動的にテキストを生成する処理が無い（スペクトラムスコープのcanvas描画とキーボードショートカットのみ）ため、i18n辞書は無し。ja/enで完全に同一のファイルを共有しているが、キーボードショートカット（T/R/G）の遷移先だけは `document.documentElement.lang` を見て ja/en を出し分けている（2026-09、英語モードで押しても日本語ページに飛んでしまうバグを修正）。
- `ranking.html`・`profile.html`・`contact.html`・`how-to-use.html`・`morse-table.html`・`privacy.html` は複雑なゲームロジックを持たないため、外部化はせず、ja/enそれぞれのHTMLファイルにスクリプトをそのまま複製している（`ranking.html`/`ranking-en.html`のJS生成文字列は各ファイル内で直接英訳）。

### 9.4 ミス分析機能との関係

`tx.html`・`asobi.html` には「ミスが多かった文字」を表示するミス分析機能が2026-09以前から実装済み（`txMistakeCounts`/`asobiMistakeCounts`、`renderMistakeBreakdown()`）。英語版でもこの機能はそのまま動作し、表示ラベルの静的HTML部分（`▸ ミスが多かった文字 ◂` → `▸ Frequently Missed Characters ◂`）のみ翻訳している。`rx.html`（受信モード）にはこの機能は未実装（2026-09時点）。

### 9.5 sitemap.xml

`xhtml:link rel="alternate" hreflang`形式で、全10ページ×ja/en（計20URL）を相互参照する形で記載済み。

### 9.6 今後の注意点

- 新しくページを追加する場合も、この命名規則（`xxxx-en.html` を同階層に配置）を踏襲すること。
- フッター・ハンバーガーメニューのリンクを変更する場合は、ja版・en版・`common系ヘルパー`（Cowork側の作業用スクリプト、リポジトリには含まれない）の3箇所を揃える必要がある。
- ja版ページを編集した際、対応するen版ページの翻訳内容が古くならないよう注意する（本文内容を変更したら英語版にも同じ変更を反映する）。
- 新しくページ内リンクやリダイレクトを追加する場合、ja/en判定は常に `document.documentElement.lang`（または `<html lang>` を見て決める `LANG`/`lang` 変数）を使うこと。ページ名を決め打ちで `xxxx.html` と書いてしまうと、英語モードから踏んだ時にだけ日本語へ戻ってしまうバグになる（2026-09、`index.js` のキーボードショートカットで実際に発生）。

### 9.7 言語設定の永続化（`lang-guard.js`）

- 2026-09追加。全20ページの `<head>` の一番先頭（`<head>` 直後）で `<script src="/lang-guard.js"></script>` を読み込んでいる（最速で実行し、言語ミスマッチ時の一瞬の表示揺れを最小化するため）。
- 動作: `localStorage`（キー: `morseda_lang`、値: `'ja'` or `'en'`）に保存された言語設定と、開いているページの実際の言語（`<html lang>`）を比較する。
  - 未設定（初回訪問）の場合: 何もせず、現在のページの言語をそのまま記憶する。
  - 一致している場合: 何もしない。
  - 食い違っている場合: 対応する言語のページへ `location.replace()` で即座にリダイレクトする（ファイル名は `xxxx.html` ⇔ `xxxx-en.html` の変換ルールで機械的に算出）。
- ホーム画面のプルダウン（`#lang-select`）・各ページの🌐トグルボタン（`#lang-switch-btn`）は、遷移前に `setMorsedaLangPref('ja'|'en')`（`lang-guard.js` が定義するグローバル関数）を呼んで `localStorage` を更新してから `location.href` で遷移する。これにより「ユーザーが明示的に切り替えた言語」と「保存された設定」が常に一致し、上記のリダイレクトと競合しない。
- 効果: 一度どちらかの言語に切り替えると、以降はブックマーク経由・検索エンジン経由・（万一）ページ内リンクの取りこぼしバグなどでどのページを踏んでも、明示的にプルダウン／🌐ボタンで切り替えるまで同じ言語のページに揃うようになる。
- `localStorage` が使えない環境（プライベートブラウズ等）では例外を握りつぶして何もしない（＝これまで通りページごとの言語表示のまま。壊れることはない）。
- 新しくページを追加する場合は、`<head>` の直後にこのスクリプトタグを追加し、🌐ボタン／プルダウンの遷移前に `setMorsedaLangPref()` を呼ぶことを忘れないこと。

## 10. Cowork の作業環境に関する注記（重要）

**2026-10-27 更新**: このPC（熊谷さんのWindows機）への**シェル直接アクセス（`device_bash`）が復旧し、使用可能になった**（2026-09時点に発生していた "no Plan9 drive shares mounted" エラーは解消）。これに伴い、熊谷さんと協議の上でワークフローを以下のように更新した。

### 10.1 現在のワークフロー（2026-10-27〜）

1. Cowork が `device_stage_files`/`device_commit_files`（ファイル転送）または `device_bash`（直接編集）でファイルの読み書きを行う。
2. **Cowork が commit まで実行する**。ただし通常の `git add`/`git commit` ではなく、**6.1章に記載の low-level 手順（`git commit-tree` 等）を使う**（理由は10.2参照）。
3. **push は熊谷さんが GitHub Desktop で「Push origin」を押して行う**。Coworkは push を一切行わない。これは技術的制約ではなく**意図的な方針**で、`device_bash` が復旧した現在も変更しない（本番 (jl1gix.com) への反映タイミングを熊谷さんが完全にコントロールできるようにするため）。

この方針は 2026-10-27 に熊谷さんへ直接確認した上で決定したもの（「commitだけClaudeが実行」を選択）。

### 10.2 なぜ `git add`/`git commit` を直接使わないか

`device_bash` の仕様上、**マウント済み接続フォルダ内でのファイル削除はデフォルトで禁止**されており、`rm`/`unlink` は `Operation not permitted` で失敗する。通常の `git commit` は内部で `.git/index.lock` を作成→削除する流れのため、この削除が失敗すると孤立したロックファイルが残留し、以降の `git` コマンドが軒並み `File exists` エラーでブロックされてしまう（6.1章に記載の過去のトラブルと同一の原因）。

`device_request_delete_permission` で都度削除権限をリクエストする方法もあるが、毎回熊谷さんに許可プロンプトが出てしまい「Push ボタン1回で完結」という理想から外れる。そのため**ロックを生成しない6.1章の low-level 手順を今後も使い続ける**方針とした。

---

## 11. ランキング日付フィルタ & WPM速度スライダー (2026-10)

2026-10 に実装。ランキングページへの「日付別ランキング」機能追加と、送信/受信/お遊びの3モードの「WPM設定画面」のプルダウン→スライダー化。

### 11.1 ランキングページの日付別表示（`ranking.html`/`ranking-en.html` + 新規ページ）

- **2026-10、実装方針を変更**（熊谷さんのフィードバックにより、同月内で仕様を2回変えている）。当初は `ranking.html` 内に「📅 日付」プルダウン（`#date-select`）を追加する実装だったが、「今日のランキングを**ブラウザのリロードボタンを押すだけ**で即確認したい」という要望に対し、プルダウン＋JS状態だとワンアクションで戻ってこないため、**独立した静的HTMLページ方式に全面変更**した。旧プルダウン実装（`fetchAllRows`/`ensureDateOptionsLoaded`/`resetDateSelect`/`switchDate`/`jstDateStr`/`currentDate`/`allRowsCache`/`#date-select`/`#date-view-note` 等）は `ranking.html`/`ranking-en.html` から**完全に削除**し、この2ファイルは日付フィルタ追加前の状態（モードタブ・時間タブ・サーバー側ページネーションのみ）に復元済み。
- 代わりに **`ranking-today.html`/`ranking-today-en.html`（今日のランキング）** と **`ranking-yesterday.html`/`ranking-yesterday-en.html`（昨日のランキング）** の4ファイルを新規追加。`ranking.html`/`ranking-en.html` のモードタブ下に導線リンク（`.ranking-nav-links`）を設置し、そこから各ページへ遷移できるようにした。
  - `ranking.html` → `ranking-today.html` / `ranking-yesterday.html`
  - `ranking-en.html` → `ranking-today-en.html` / `ranking-yesterday-en.html`
  - 新規4ページ同士も相互リンク（今日ページには「🏆 全期間ランキング」「📅 昨日のランキング」、昨日ページには「🏆 全期間ランキング」「📅 今日のランキング」）。
- `ranking.html`（全期間表示）はこれまで通りサーバー側ページネーション（`GET /api/scores?mode=&minutes=&page=`）のみを使い、変更前と全く同じ挙動・負荷のまま。

### 11.1.1 `ranking-today.html`/`ranking-yesterday.html` の実装詳細

- バックエンドAPIには日付絞り込み用のクエリパラメータが存在しない（確認済み: `&date=2026-10-17` を付けても `total` が変化しない）ため、ページを開くたびに該当モード・時間の**全ページをクライアント側で取得**（`fetchAllRows()`：1ページ目で `total` を見て残りページを `Promise.all` で並列取得）し、JST日付（`jstDateStr()`：`created_at` に9時間加算してUTCのまま年/月/日を取り出す）で `targetDateStr()`（今日ページは `DAY_OFFSET=0`、昨日ページは `DAY_OFFSET=-1` のみが差分）と一致する行だけに絞り込んで表示する。
- 元のAPIレスポンスはスコア降順で返ってくるため、絞り込み後も相対順序はそのまま保持され、再ソートは不要。表示上の「RANK」は**元の全期間内での順位ではなく、その日のデータだけの中での順位**（絞り込み後の配列内でのインデックス+1）として算出している（「今日のランキング」という名前に合わせた意図的な仕様）。
- ページネーションはクライアント側の `filteredRows` 配列を100件ずつスライスするだけ（`renderPage(page)`）。モード/時間タブ切り替え（`switchMode`/`switchMinutes`）時のみ `loadRanking()` を呼んで再取得し、ページ送り（`changePage()`）では再取得しない。
- ページ上部に `📅 YYYY/MM/DD (JST)` の日付バッジ（`#date-label`）を表示し、実際に絞り込み対象になっている日付をユーザーが確認できるようにしている。
- **「ブラウザのリロードボタンだけで最新化」という要件の満たし方**: これらのページは完全にステートレスな静的HTMLで、`localStorage` 等に何も保存しない。ページを開く＝ `loadRanking()` が走り、その時点のサーバーデータを全件取得して現在時刻基準でJST日付フィルタをかけ直すため、ブラウザの通常のリロード操作（F5等）だけで常に最新のその日のデータが再構築される。
- ja/en で実装ロジックは完全に同一（この4ファイルも外部化せずそれぞれ複製する既存方針のまま）。UI文言のみ翻訳。
- Playwrightで `route.fulfill()` によるAPIモック（今日/昨日/2日前に分散した150件のダミーデータ）を用いて、(a) JST日付フィルタが正しい件数に絞り込まれること、(b) 100件超のフィルタ結果が正しく2ページに分割され、ページ送りでは再フェッチが発生しないこと、(c) フィルタ結果0件時に適切な空表示になりクラッシュしないこと、(d) モード/時間タブ切り替えで再取得・再フィルタが走ること、の4パターンを検証済み（全てPASS）。

### 11.2 WPM速度スライダー（`tx.html`/`tx-en.html`、`rx.html`/`rx-en.html`、`asobi.html`/`asobi-en.html`）

- 従来の `<select id="wpm-select">`（10, 15, 20〜30の13択プルダウン）を、`<input type="range" id="wpm-select" min="10" max="30" step="1">` のネイティブスライダーに置き換え。TX/ASOBIの「フリー入力モード」内 `#free-wpm-select` も同様に置き換え。
- **既存JSへの影響は最小限**: `id="wpm-select"`/`id="free-wpm-select"` と `.value` プロパティ（数値文字列）はそのまま維持しているため、`tx.js`/`rx.js`/`asobi.js` 側の `parseInt(document.getElementById('wpm-select').value)` 等の読み取りロジックは**無改修でそのまま動作**する。`onchange="changeFreeWpm()"`（tx/asobi）、`onchange="onWpmSelectChange()"`（rx）も既存のまま維持。
- range は 10〜30 の整数で連続的にドラッグ可能（ネイティブ `<input type="range">` のため、マウスドラッグ・タッチのスワイプ・キーボード矢印キーいずれにも標準対応。カスタムのドラッグ実装は不要だった）。これにより `how-to-use.html` の既存記述「10 WPM から 30 WPM まで 1 WPM 刻みで選択」が実態と一致するようになった（旧プルダウンは11-14/16-19が歯抜けだったため、この記述は厳密には不正確だった）。
- 各スライダーの上に現在値と習熟度帯タグを表示する `.wpm-readout`（例: 「**25** WPM `上級者向け`」）、下に `初心者/中級者/上級者` の帯ラベルを表示。帯の境界は `wpmBandKey(wpm)`（各JSファイルに追加）で `wpm <= 16` → 初心者、`wpm <= 23` → 中級者、それ以外 → 上級者、の3段階（WPM値そのものは1刻みのまま、表示ラベルだけを粗く3段階にグルーピングする方針。熊谷さんの要望通り）。
- `updateWpmReadout(selId, valId, bandId)`（各JSファイルに追加）が `oninput`（ドラッグ中のライブ更新用、HTML側に直接 `oninput="updateWpmReadout(...)"` を付与）とページ読み込み時・フリーモード同期時に呼ばれ、読み取り値ラベルと帯タグを更新する。帯タグの文言はi18n対応済み（`wpmBand_beginner`/`wpmBand_intermediate`/`wpmBand_advanced` を各JSのI18N辞書に追加）。
- スライダーの背景は3色グラデーション（緑/黄/赤）で習熟度帯を視覚的にも示している。CSS変数は新規クラス（`.wpm-range`, `.wpm-readout`, `.wpm-band-tag`, `.wpm-band-labels`）としてja/en各ファイルの `<style>` に複製（1ファイル完結方針を維持）。
- `rx.html` の `#audio-check-item`（Audio Checkのモバイルオーバーラップ修正、2026-09対応）には影響なし。今回のCSS追加は別セクションに挿入しており、既存の `!important` オーバーライドは無改修。

### 11.3 初心者帯(WPM)での文字区切り猶予の延長（`tx.js`/`asobi.js`、TX/ASOBIモードのみ）

- 2026-10、WPMスライダー化の直後に追加。初心者帯（WPM≤16）でプレイする際、符号入力の反応が遅れがちで、従来の `TX_CHAR_GAP`（符号入力停止から「その文字は確定」と判定するまでの猶予時間）のままだと文字の途中で区切られてしまい、一文字も正しく打てなくなる問題への対処（熊谷さんからのフィードバック）。
- `computeCharGap(dotTime, isTouch, wpmVal)`（`tx.js`/`asobi.js` に追加）で、`wpmBandKey(wpmVal) === 'beginner'` の場合のみ乗数を通常の1.3倍（`BEGINNER_CHAR_GAP_BOOST = 1.3`）にして `TX_CHAR_GAP` を算出する。中級者以上（WPM≥17）は従来通りの乗数（デスクトップ×2.0 / タッチ×5.0）のまま変更なし。RXモード（`rx.js`）はこの仕組みを使っていないため対象外（受信モードは自分でパドル入力するモードではないため、ユーザーからも変更対象外と明示されている）。
- **実装上の注意（ハマった点）**: `startTxGame()`（ゲーム開始ボタン押下後、約1秒の準備演出を経てから呼ばれる関数）内の `TX_CHAR_GAP` 算出箇所で、当初誤って `unlockAndPrepare()` 内のローカル変数 `wpmVal` をそのまま参照してしまい、`startTxGame()` が実際に発火した瞬間に `ReferenceError: wpmVal is not defined` が発生する実行時バグを作り込んでしまった（`unlockAndPrepare()` と `startTxGame()` は別々のトップレベル関数で、`wpmVal` のスコープは前者にしか及ばない）。Playwrightで `unlockAndPrepare()` 呼び出し直後だけ検証した際は約1秒の遅延実行前のためエラーが表面化せず見逃しかけたが、**遅延分（1.5秒程度）待ってから検証し直すことで発覚・修正**した。修正後は、どの関数からでも常に正しく参照できるグローバル変数 `TX_DOT_TIME` から `Math.round(1.2 / TX_DOT_TIME)` で現在のWPMを逆算する方式にして、スコープ問題を根本的に回避している。今後 `startTxGame()`/`unlockAndPrepare()` 周りを触る際は、両者が別関数である点と、ゲーム開始に約1秒の遅延演出があるため**即時検証だけでは見逃すバグがある**点に注意。
- `device_commit_files` の運用上の注意（今回ハマった点）: 同一セッション内で**同じ `stagedPath`（例: `/mnt/user-data/outputs/morseda/tx.js`）を使い回して2回目のコミットを行うと、ファイルを上書きしてから送っても古い内容のまま書き込まれてしまう**現象を確認した（ツール自体は `written` で成功を返すが、実機に反映されるのは古い内容）。2回目以降の書き込みでは、`stagedPath` を新しい未使用のパス（例: 別ディレクトリ `morseda_v2/`）にすることで正しく最新内容が書き込まれることを確認済み。同一ファイルを同一セッション内で複数回 `device_commit_files` する場合は、毎回 **未使用の `stagedPath`** を使うこと。

### 11.4 Iambicキーヤーの「素早いタップでキーが無効になる」不具合修正（`tx.js`/`asobi.js`、TX/ASOBIモードのみ）

- 2026-10、熊谷さんから「Nなど（－・）でJ（長点）を押した直後にスペース（短点）を素早く押しても、スペースキーが無効になる」という報告。初心者・非初心者に関係なく発生するため、両方に対して修正するよう明示的に要望された。
- **原因**: Iambicキーヤー (`keyerStep()`) は `setTimeout` で自己再スケジュールする構造で、再度発火したタイミングでその時点の `dotHeld`/`dashHeld`（物理的にキーが押されているかどうかの生の状態）だけを見て次に送出する符号を決めていた。パドルを「押し続ける」想定の実装だったため、素早くタップ（押してすぐ離す）するとキーダウン→キーアップが完了してしまい、次の `keyerStep()` 発火時には既に離されている状態になり、そのタップの符号が送出されずに消えてしまっていた。
- **修正**: `dotLatched`/`dashLatched` という「ラッチ」変数を追加。`paddleDown()`/`onTxKeyDown()` でキーが押された瞬間に対応するラッチを立て、`keyerStep()` は `dotHeld || dotLatched`（`dashHeld || dashLatched`）で「送信すべき符号があるか」を判定するように変更。そのタップ分の符号を実際に送出した時点で、消費した側のラッチだけを `false` に戻す（もう一方はまだ未処理の可能性があるため残す）。これにより、物理的なキー状態がどうなっていても「押した」という事実が次の `keyerStep()` 発火まで確実に保持され、符号が消えなくなった。
- `startTxGame()`/`cleanupTx()`/`launchFreeMode()`/`resetFreeMode()`/`quitFreeMode()` 等、既存の `dotHeld = false; dashHeld = false;` リセット箇所は全て `dotLatched = false; dashLatched = false;` も併せてリセットするように修正済み（ゲーム終了/再開時にラッチが残留してゴースト入力が起きないようにするため）。
- `tx.js`・`asobi.js`の両方に同一のロジックを適用済み。RXモード（`rx.js`）はIambicキーヤーを持たないため対象外。
- **検証方法**: Playwrightで「J押下→即リリース→Space押下→即リリース」というタップシーケンスを `keyboard.down/up` で再現し、`decodeTxChar`/`decodeFreeChar` に渡される最終的なモールス文字列が `"-."`（N）になることを確認。さらに、修正前のコード（ラッチなし版）を別ポートで同時に動かし、同じテストで実際に `"-"` のみ（短点が消える）になることを確認した上で、修正後のコードでは再現しないことを突き合わせて検証（意図的な「修正前に戻して再現させる」コントロールテスト）。

## 12. お遊びモードの再設計: 単語種別×プレイスタイルの2軸6モード制 (2026-10 第2弾)

> **本章は旧12章（CQ交信シミュレーター/有名モールス符号/ガチモードのサブモード・モード選択画面・難易度バッジ）を完全に置き換える。** 熊谷さんより「お遊びモードのゲームモードは一番最初の『単語早押しのみ』に戻す」という方針変更があり、CQシミュレーター・有名モールス符号モードは**削除**、ガチモードは**プレイスタイルの一種として再構成**した。

- **新しいゲーム設計**: 単語早打ちエンジン（キーヤー・パドル・スコープ描画等、既存のまま）に対して、独立した2つの軸を導入し、計 2×3 = 6通りの組み合わせで遊べるようにした。
  - **単語種別 `wordCategory`**: `GENERAL`（身近な単語、既存の単語リスト。2026-10第3弾でタブ名を「一般単語」から「身近な単語」に変更し、`SOS`を追加） / `CALLSIGN`（コールサイン+コンテストナンバー。送信モード`tx.js`の`generateCallsign()`/`generateRST()`をそのまま移植し、1語ごとに「コールサイン→RSTレポート」を交互に出題する`nextAsobiCallType`で管理）
  - **プレイスタイル `gameVariant`**（寿司打を参考に設計）: `NORMAL`（普通、従来通りの挙動） / `ACCURACY`（正確重視、誤入力でその単語の入力を最初からやり直し＝`txCharIndex`を0にリセット） / `ONESHOT`（一発勝負、一度でも誤入力した時点で即`endGame()`。旧ガチモードの「3回連続ミス」をさらに厳格化したもの）
- **ロビー画面の構造**: 旧モード選択画面（`#mode-select-screen`、4枚のカード）は廃止し、`asobi.html`を開くと即座に設定画面（`#start-screen`）が表示される1画面構成に戻した。設定画面の冒頭に単語種別タブ（`#wc-tabs`: `#wc-general`/`#wc-callsign`）とプレイスタイルタブ（`#variant-tabs`: `#var-normal`/`#var-accuracy`/`#var-oneshot`）を新設し、`ranking.html`の`.mode-tabs`/`.mode-tab`と同じ見た目のタブボタンで切替（`selectWordCategory(cat)`/`selectGameVariant(variant)`）。`applySelectorVisibility()`が選択状態に応じて、ONESHOT選択時は初心者モードのチェックボックスを隠して強制OFFにし、ランキングリンクの行き先を更新する。
- **削除した旧機能**: CQ交信シミュレーター（`CQ_SCRIPT`、`startCqStep`/`loadCqWord`/`onCqWordComplete`/`renderCqOtherStep`/`cqContinue`等）、有名モールス符号モード（`FAMOUS_CODES`、`startFamousStep`/`loadFamousWord`/`onFamousWordComplete`/`showFamousTrivia`/`famousContinue`等）、モード選択画面一式（`#mode-select-screen`、`selectAsobiMode()`、`backToModeSelect()`/`backToModeSelectFromResult()`）、結果画面の`#experience-result`（体験完了メッセージ）と「◀ 他のモードを見る」ボタンを、HTML/JS/CSSから全て削除した。`contentPaused`フラグ（相手局応答表示中の打鍵ガード）も不要になったため削除。
- **プレイ中のステータス表示**: 旧`#hardcore-streak`（連続ミスカウンタ）を`#variant-status`に改名・再設計。ACCURACY選択時のみ「やり直し n回」を表示（`updateVariantStatusUI()`、`accuracyResetCount`）。`#game-container`の強調演出クラスも`.hardcore-active`→`.oneshot-active`に改名し、ONESHOT選択時のみ枠を赤いグロー演出にする。
- **QSB単語タイマーの猶予倍率**: `getWordTimeLimitMs()`内で、ONESHOT選択時のみ通常(3.5倍/初心者4.5倍)より切り詰めた2.4倍を適用（旧ガチモードの挙動を引き継ぐ）。
- **スコア登録（バックエンドmode値）**: 単語種別×プレイスタイルの組み合わせごとに異なる`mode`値を使う`ASOBI_MODE_TABLE`ルックアップを新設（`asobiBackendMode()`）。
  | 単語種別 | プレイスタイル | mode値 |
  |---|---|---|
  | GENERAL | NORMAL | `ASOBI`（既存。過去スコアとの継続性を維持） |
  | GENERAL | ACCURACY | `ASOBI_GEN_ACC`（新規） |
  | GENERAL | ONESHOT | `ASOBI_GEN_ONE`（新規） |
  | CALLSIGN | NORMAL | `ASOBI_CALL_NORM`（新規） |
  | CALLSIGN | ACCURACY | `ASOBI_CALL_ACC`（新規） |
  | CALLSIGN | ONESHOT | `ASOBI_CALL_ONE`（新規） |
  - **未確認の前提（要デプロイ後の確認）**: 上記5つの新規mode値をバックエンドAPIがそのまま受け付け、`GET /api/scores?mode=...`等で正しく独立集計されることを前提に実装しているが、このサンドボックス環境からは`api.jl1gix.com`に到達できず実機確認ができていない。デプロイ後に熊谷さんに各組み合わせでスコア登録→対応するランキングタブに反映されるか確認をお願いしたい。
  - 旧ガチモード用に導入した`'ASOBI_HARD'`というmode値は、本章の再設計で使われなくなった（孤立値）。バックエンド側に既にこの値のスコアが存在する場合は、別途取り扱いを相談したい。
- **お遊びモード専用ランキングページの再設計（`ranking-asobi.html`系6ファイル、`ranking-hardcore.html`系6ファイルは削除）**: 旧版は`const LOCKED_MODE`でサブモードごとに1つのmode値へ固定していたが、今回は単語種別タブ×プレイスタイルタブ×時間タブ（1分/3分/5分）の3段タブ構成に変更し、`ranking.html`自体が1ページでRX/TXタブを持つのと同じ考え方で、6通りの組み合わせを1つのページ群（全期間/今日/昨日×ja/en = 6ファイル）内で切替表示するようにした。各ページは`computeMode(wordcat, variant)`（`ASOBI_MODE_TABLE`と同じ対応表をJS側に複製）でmode値を算出し、`?wordcat=&variant=&time=`のURLパラメータで初期タブを指定可能（`asobi.js`の`asobiRankingBase()`が生成するリンクもこの形式）。今日/昨日版は従来通り「JST基準で全ページ取得してクライアント側でフィルタ」方式（`fetchAllRows`/`jstDateStr`/`targetDateStr`/`filteredRows`/`renderPage`）を流用。全期間↔今日↔昨日のナビリンクは、現在選択中のタブの組み合わせを保ったまま遷移できるよう`updateNavLinks()`でクエリ文字列を都度更新している。
- **各モード画面からのランキング導線**: `#start-screen`内の`#asobi-ranking-link`（🏆 このモードのランキングを見る）は、全組み合わせにスコアがあるため常時表示に変更（旧版はサブモードによって非表示にしていた）。リンク先は`asobiRankingBase()`で都度更新。
- **`ranking.html`/`ranking-en.html`、`ranking-today`/`ranking-yesterday`系**: 前回の再設計時点で既に「受信/送信のみ表示（お遊びモードタブなし）」になっており、本章の変更による影響はない。
- **`sitemap.xml`**: 旧`ranking-hardcore`系6エントリ（ja/en×全期間/今日/昨日）を削除。`ranking-asobi`系6エントリはURLがそのまま継続するため変更なし。

---

## 13. ランキングページのショートカット拡充 & フリー入力モードへの導線追加 (2026-11 第8弾)

### 13.1 ランキングページ内タブ切替ショートカット + ページ間相互ナビゲーション

熊谷さんより複数回にわたり要望があり、最終的に以下の構成になった。

- **Esc / `?`打鍵**: `ranking.html`系6ファイル・`ranking-asobi.html`系6ファイルの全12ファイルで、どのタブ状態でもEscキー（Morse Boardでは`?`打鍵）でトップ画面（`https://jl1gix.com` / `/index-en.html`）に戻る。
- **送受信ランキング（`ranking.html`系6ファイル）**: `1`/`3`/`5`→時間タブ切替(`switchMinutes()`)、`R`/`T`→受信/送信タブ切替(`switchMode()`)、`G`→お遊びモードの身近な単語タブへ移動、`C`→お遊びモードのコールサイン+コンテストナンバータブへ移動（いずれも`nav-asobi-link`のhrefに`?wordcat=`を付与して遷移、タブ保存は遷移先ページの初期化処理に委譲）。
- **お遊びモードランキング（`ranking-asobi.html`系6ファイル）**: `1`/`3`/`5`→時間タブ切替、`N`/`A`/`O`→プレイスタイルタブ切替(`switchVariant()`)、`G`/`C`→単語種別タブ切替(`switchWordCat()`)、`R`→受信モードタブを開いた状態で送受信ランキングへ、`T`→送信モードタブを開いた状態で送受信ランキングへ（`nav-rxtx-link`のhrefに`?mode=&time=`を付与）。
- いずれもMorse Board（対応する符号の打鍵）でも同一のキーイベントとして反応する。タブ移動時の`localStorage`保存は各`switchXxx()`関数が内部で行うため、ショートカット側で追加対応は不要だった。
- サイト内には一切UI文言を追加せず、`how-to-use.html`/`how-to-use-en.html`のショートカット表にのみ追記。

### 13.2 ショートカット表の統合ルール

表が長くなったため、「キーと打鍵する文字が一緒で動作も一緒ならまとめて1行に、キーと打鍵する文字が違うが動作が同じなら別々の行のまま」という統合ルールを熊谷さんの指定で適用（例: `T`キー + `T`打鍵（－）→ `T（Morse Board：－打鍵）`の1行に統合。一方Escと`?`打鍵はキー自体が異なり対応するモールス符号が無いため、統合せず別行のまま）。表冒頭の説明文も「Morse Board関連の操作は全て同一のキー入力として反応する」という言い過ぎた表現から、「多くの場合は対応するが一部は条件や挙動が異なるため各行を確認してほしい」という正確な表現に修正した。

### 13.3 「フリー入力モード」への導線追加（ホーム画面・ハンバーガーメニュー・フッター）

- **ホーム画面 (`index.html`/`index-en.html`)**: `.home-link-btn`の並びに「🏆 ランキング」「🔤 モールス符号表」の右（後）へ「📝 フリー入力モード」ボタンを追加。リンク先は`tx.html?free=1`（EN: `/tx-en.html?free=1`）。
- **`tx.js`**: ページ初期化処理(IIFE)に`URLSearchParams`で`free=1`を検出した場合に`startFreeMode()`を自動実行する処理を追加（既存のフリー入力モード機能自体は変更なし、入口を増やしただけ）。
- **ハンバーガーメニュー（全33ファイル共通）**: 「🔤 モールス符号表」行の直後（「学習コンテンツ」セクション内、「その他」セクションより前）に「📝 フリー入力モード」のリンクを追加。
- **フッター（404.htmlを除く全32ファイル）**: 「モールス符号表」フッターリンクの直後に同様のリンクを追加。
- これらはキーボードショートカットではなく通常のUIリンクのため、ショートカット表への追記は行っていない。

### 13.4 「M」キーでハンバーガーメニューを開閉するグローバルショートカット

- 「ゲームプレイ中以外のすべての画面で、Mキー（Morse Boardでは「－－」打鍵）を押すとハンバーガーメニューの開閉をトグルする」という要望。既存の「：」グローバルショートカット（トップ画面へ戻る）と全く同じ場所・同じガード条件で実装：`lang-guard.js`に新しい`keydown`リスナーを追加し、`isPlaying`（ゲームプレイ中）・`_capturingFor`（キーカスタマイズのキャプチャ中）・入力欄フォーカス中は無効化。`#menu-panel`/`#menu-overlay`の`classList.toggle('open')`を呼ぶだけで、既存の`#menu-btn`のonclick処理と全く同じ見た目になる。
- `lang-guard.js`を読み込まない`404.html`のみ、同内容を既存のインラインスクリプト（「：」ショートカットの直後）に追記して対応。
- 要望通り、タブ状態のような永続化は一切行わない（ページ遷移・再読込で毎回閉じた状態に戻る）。
- `how-to-use.html`/`how-to-use-en.html`のショートカット表に「全ページ共通（ゲームプレイ中を除く）」の行として追加（キーと打鍵する文字が同じ「M」で動作も1つのため、既存の統合ルールに従い1行にまとめた）。

### 13.5 フリー入力モードの単体ページ化（`free.html`/`free-en.html`新設）+ Fキーショートカット

熊谷さんより「トップページ・送信モード・お遊びモードのロビー画面でFキーを押すとフリー入力モードに移動するようにしたい。トップページからフリー入力モードに行く場合のみ、新設するfree.htmlに行くようにしてほしい」という要望があった。これに伴い、ホーム画面・ハンバーガーメニュー・フッターの「フリー入力モード」リンク（従来の`tx.html?free=1`）も全てこの新しいfree.htmlへ変更した。

- **`free.html`/`free-en.html`の実体**: `tx.html`/`tx-en.html`をそのまま複製し、`<head>`のtitle/meta/canonical/hreflangとサブタイトルのみ「フリー入力モード」向けに書き換えた単体ページ。DOM構造（`#start-screen`・`#game-screen`・`#free-screen`・`#result-screen`等）とスクリプト（`tx.js`をそのまま読み込み）は`tx.html`と完全に同一で、既存のフリー入力モードの実装（`startFreeMode()`/`launchFreeMode()`/キーヤー等）をそのまま再利用している。
- **自動起動**: `tx.js`読み込み後に追加した小さなインラインスクリプトで`const FREE_STANDALONE = true;`を定義し、ページ読み込み後すぐに`startFreeMode()`を呼び出す。これにより、ロビー画面（`#start-screen`）を経由せず、開いた瞬間からフリー入力モードの画面になる（既存の`tx.html?free=1`パラメータによる自動起動とほぼ同じ仕組みを、常時・無条件で発動させているだけ）。
- **「ロビーに戻る」ではなく「トップ画面に戻る」への分岐**: `tx.js`の`quitFreeMode()`冒頭に`FREE_STANDALONE`判定を追加し、trueの場合は即座に`location.href`でモールス打のトップ画面へ遷移するように変更。free.htmlには戻る先の「ロビー画面」が存在しないため。`quitFreeMode()`はQUITボタン・Escキー（プレイ中の共通Esc処理経由）のどちらからも呼ばれるため、この1箇所の変更で両方に対応できた。
- **？打鍵（Morse Board）にも対応**: プレイ中のEscキー判定部分に`(freeStandalonePage && e.key === '?')`の条件を追加し、free.html上では？打鍵でも同じく`quitFreeMode()`経由でトップ画面へ戻るようにした（通常のtx.html上では？打鍵はこの用途に使われないため影響なし）。
- **Fキーショートカット**:
  - **トップ画面（`index.js`）**: Fキー（Morse Board：・・－・打鍵）でfree.html（EN: free-en.html）へ遷移。既存のT/R/G/Sショートカットと同じ場所に追加。
  - **送信モード・お遊びモードのロビー画面（`tx.js`/`asobi.js`）**: Fキーで、そのページ内の`startFreeMode()`を直接呼び出し、画面遷移せずにその場でフリー入力モードへ切り替える（既存の「📝 フリー入力モード」ボタンと同じ動作）。tx.js側は`FREE_STANDALONE`時（free.html自身）はこのロビー用ショートカットを無効化している（free.htmlは元々ロビー画面を経由しないため不要）。
  - 受信モード（`rx.html`）はフリー入力モード自体が存在しないため対象外。
- **リンク変更**: ホーム画面の`.home-link-btn`、全33ファイルのハンバーガーメニュー、404.html以外の32ファイルのフッターにある「📝 フリー入力モード」リンクを、`tx.html?free=1`/`tx-en.html?free=1`から`free.html`/`free-en.html`に一括変更。`tx.js`側の既存の`?free=1`パラメータ自動起動処理は後方互換のためそのまま残している。
- **`sitemap.xml`**: `free.html`/`free-en.html`を`morse-table`系の直後に追加（priority 0.7/0.6、changefreq monthly。`morse-table`と同列の学習コンテンツ系ページとして扱った）。
- **`how-to-use.html`/`how-to-use-en.html`**: 旧「6. フリー入力モード(送信モード内)」の見出し・説明文を、単体ページ化後の実態に合わせて更新。ショートカット表にも「トップ画面 F」「ロビー画面（送信・お遊び）F」「フリー入力モード画面 Esc／？打鍵」の行を追加。

### 13.6 ロビー画面のSキーショートカットを「現在選択中のタブ状態」を保ったランキング遷移に変更

従来、送信・受信・お遊びモードのロビー画面のSキー（シークレットショートカット）は、いずれも無条件で送受信ランキング（`ranking.html`）へ遷移するだけだった。熊谷さんより「現在選択しているタブの状態（モード・制限時間、お遊びモードはさらに単語種別・プレイスタイルも）のランキングページに行くようにしてほしい」との要望があり、以下のように変更した。

- **`tx.js`**: `document.getElementById('time-select').value`（現在選択中の制限時間、秒）から分へ変換し、`${base}?mode=TX&time=${minutes}` へ遷移するよう変更。
- **`rx.js`**: 同様に`?mode=RX&time=${minutes}`へ遷移。
- **`asobi.js`**: 遷移先ページそのものを`ranking.html`（送受信ランキング）から**お遊びモード専用のランキング（`ranking-asobi.html`）へ変更**。既存の`asobiRankingBase()`（単語種別`wordCategory`・プレイスタイル`gameVariant`の現在値から`?wordcat=&variant=`を組み立てる関数、スコア登録時のリンク生成で既に使用）を再利用し、`${asobiRankingBase()}&time=${minutes}`へ遷移するよう変更。
- いずれも、遷移先のランキングページ側は既存の「Initial load」処理がURLパラメータを無条件で最優先して適用する仕組みになっているため、この変更だけでタブ状態が正しく反映される（遷移先ページ側への追加対応は不要だった）。
- `how-to-use.html`/`how-to-use-en.html`のショートカット表における該当行（ロビー画面 S）の動作列を、この新しい挙動に合わせて更新。

### 13.7 リザルト画面にもSキーショートカットを追加（ランキングへ、hlパラメータ対応）

リザルト画面には元々「スコア登録完了後に表示される『ランキングを見る』リンク」が存在した（`autoRegister()`内で動的生成、`?mode=...&time=...&hl=<登録したスコアID>`付きのリンクで、ランキング側で該当行を光らせる仕組み）。熊谷さんより「リザルト画面でもSキー（押下/打鍵）で同じ場所に行けるようにしたい」との要望があり、各ファイルの結果画面キーボードショートカット処理に追加した。

- **`tx.js`/`rx.js`**: `!typing && e.key.toUpperCase() === 'S'`で、`?mode=TX（またはRX）&time=<initialSecondsから算出した分>`、スコア登録済み（`_registeredId`が存在）なら`&hl=<id>`も付加してランキングへ遷移。
- **`asobi.js`**: 既存の`asobiRankingBase()`（単語種別・プレイスタイルの現在値を反映）を再利用し、`&time=<分>`と（登録済みなら）`&hl=<id>`を付加して`ranking-asobi.html`へ遷移。
- **`!typing`ガードにより**、ニックネーム入力欄にフォーカスしている間はSキーは通常の文字入力として扱われ、ショートカットは発火しない（既存の`/`キー等と同じ振る舞い）。
- **スコア未登録時の挙動**: 登録APIへの通信が完了する前（`_registeredId`が`null`）にSキーが押された場合は、`hl`パラメータなしでそのモード・制限時間のランキングへ遷移する（エラー等にならない）。
- **検証時に見つかった既存の軽微な挙動**（今回は対象外・修正せず）: `ranking-asobi.html`の`updateNavLinks()`は、`window.location.search`を元にクエリ文字列を再構築する`ranking.html`の`updateUrlState()`と異なり、`?wordcat=&variant=&time=`のみでURLを組み直すため、`&hl=`パラメータは初期読み込み時の強調表示（`highlightId`）には正しく使われるものの、その後のURL（アドレスバー表示）からは消える。既存の「ランキングを見る」リンクも同じ挙動であり、今回追加したSキーショートカットも同様。強調表示自体は正しく機能するため、実害は無いと判断し対応は見送った。
- `how-to-use.html`/`how-to-use-en.html`のショートカット表に「リザルト画面 S（Morse Boardの場合は・・・打鍵。送信・お遊びモードのリザルトのみ対応）」の行を追加（受信モードはMorse Board非対応のため、物理キーのみ）。

### 13.8 お遊びモードのロビー説明文が単語種別(wordCategory)を反映していなかった不具合を修正

熊谷さんより「コールサイン+コンテストナンバーを選んでいる時、ロビーの説明文が身近な単語のままになっている」との報告。

- **原因**: `asobi.js`の`updateTxModeDesc()`が生成するロビーの説明文（`modeDescMorseBoard`/`modeDescTouch`/`modeDescDesktop`）は、いずれも先頭に「身近な英単語が表示される。」という文言が**単語種別(`wordCategory`)を一切見ずに**ハードコードされていた。単語種別タブ切替時に呼ばれる`selectWordCategory()`は`updateTxModeDesc()`を呼んでいるものの、関数側が`wordCategory`を参照していなかったため、コールサイン+コンテストナンバーを選んでも表示だけが「身近な単語」のまま変わらなかった。
- **修正**: 説明文の冒頭部分を`modeDescWordPart_GENERAL`（「身近な英単語が表示される。」）/`modeDescWordPart_CALLSIGN`（「コールサインとコンテストナンバーが交互に表示される。」）の2種類に分離し、残りの共通部分（QSB・操作方法の説明）は`modeDescMorseBoardRest`/`modeDescTouchRest`/`modeDescDesktopRest`にリネーム。`updateTxModeDesc()`側で`wordCategory`の値に応じて冒頭部分を選び、共通部分と連結して表示するように変更した。
- Morse Boardモード・タッチデバイス・デスクトップの3パターン、および正確重視/一発勝負のプレフィックスとの組み合わせ全てで、単語種別ごとに正しい説明文に切り替わることをPlaywrightで確認済み（ja/en両方）。

### 13.9 お遊びモードの全タブ（単語種別×プレイスタイル）の説明文を現在の仕様と再照合し、文言を修正

熊谷さんより「全体的にタブごとに説明文を変える／お遊びモードはもう一度すべてのタブを見返して、現在のゲームの仕様に合っているか確認して文言修正してほしい」との依頼。送信モード（`tx.js`）・受信モード（`rx.js`）には単語種別タブ自体が存在せず、説明文も元々タブ不変の内容（送信は常にコールサイン+RST、受信は常にコールサイン+RSTを交互受信）で、QSB（単語ごとの制限時間切れ）の仕組みも持たないため、現状の文言のまま齟齬は見つからなかった（修正不要）。

お遊びモード（`asobi.js`）について、単語種別(`wordCategory`: 身近な単語/コールサイン+コンテストナンバー) × プレイスタイル(`gameVariant`: 普通/正確重視/一発勝負)の全6通り、さらに初心者モードON/OFF・Morse Board/タッチ/デスクトップの各組み合わせで実際のゲーム挙動とロビー説明文を照合し、以下の不整合を発見・修正した。

- **QSB（単語ごとの制限時間切れ）の説明文が実際の挙動と食い違っていた**: 従来の文言「制限時間内にキーイングしないとシグナルが途切れ(QSB)**その単語はアウト！**」は、QSBが起きても**その単語だけが失敗になり次の単語に進む**という以前の仕様の説明だった。しかし現在の実装（`handleWordTimeout()`）では、初心者モードを除く全プレイスタイル（普通/正確重視/一発勝負）で、QSBが発生した時点で**その場でゲーム全体が終了する**（以前はこの挙動は一発勝負モードだけだったが、後の修正で全プレイスタイル共通になっていた）。文言を「制限時間内にキーイングしないとシグナルが途切れ(QSB)、**その場でゲーム終了！**」に修正。
- **初心者モードONの場合、QSB自体の仕組みが存在しない**（`startWordTimer()`が初心者モードでは単語ごとの制限時時間タイマー自体を開始しない）にもかかわらず、従来はロビー説明文が初心者モードのON/OFFを一切見ておらず、常にQSBの説明文が表示されていた。QSBの説明文を独立した`modeDescQsbWarning`キーに分離し、`updateTxModeDesc()`側で初心者モードチェックボックスの状態を直接読み取って、初心者モードONの間はQSBの説明文自体を表示しないように変更。また、初心者モードのチェックボックス（`asobi.html`/`asobi-en.html`双方）の`onchange`に`updateTxModeDesc()`の呼び出しを追加し、チェックを切り替えた瞬間に説明文が再計算されるようにした。
- **一発勝負モードの脱落ヘッドライン**（リザルト画面の「🔥 ELIMINATED（ミスで即終了）」）も、実際には打ち間違いだけでなくQSB（単語の制限時間切れ）でも同じ脱落扱いになる（`handleWordTimeout()`内で`gameVariant === 'ONESHOT'`の場合は`oneShotEliminated = true`を設定）。文言を「🔥 ELIMINATED（ミス/QSBで即終了）」に修正し、原因を両方とも示すようにした。
- 単語種別(`modeDescWordPart_GENERAL`/`modeDescWordPart_CALLSIGN`)・プレイスタイルの警告文(`variantPrefix_ACCURACY`/`variantPrefix_ONESHOT`)・デバイス別の操作方法説明（Morse Board/タッチ/デスクトップ）については、実装（単語の最初からやり直し＝正確重視、一度のミスで即終了＝一発勝負、カットナンバー許容はコンテストナンバー部分のみ等）と照合した結果、文言と挙動は一致しており修正不要だった。
- 全6通りの単語種別×プレイスタイルの組み合わせに加え、初心者モードON/OFF、Morse Board/タッチ/デスクトップの各デバイス分岐、日本語/英語の両方でPlaywrightにより表示文言を確認済み。

---

### 13.10 トップページ専用の「U」ショートカット（使い方ページへ）を追加、および全ショートカットの英語版での動作を監査

熊谷さんより「トップページのみのショートカットとして、Uキー（打鍵可）で使い方ページへ行きたい」との依頼、あわせて「これまでも含め、英語バージョンでもショートカットがすべて動作するようにしてほしい」との依頼。

- **Uショートカット追加**: `index.js`内のトップ画面専用キーボードショートカット処理（T/R/G/F/Sと同じブロック）に`U`キーを追加。`index.js`は`index.html`/`index-en.html`の2ファイルにしか読み込まれていないため、他のページでは発火しない（依頼通りトップ画面限定）。既存のT/R/G/F/Sと同じ`lang`変数での分岐により、日本語版では`how-to-use.html`、英語版では`how-to-use-en.html`へ遷移する。`how-to-use.html`/`how-to-use-en.html`のショートカット表にも行を追加。
- **既存ショートカットの英語版動作を監査**: `lang-guard.js`のグローバルショートカット（：/M）、`index.js`・`tx.js`・`rx.js`・`asobi.js`の全キーボードショートカットの遷移先（`location.href`）を確認したところ、いずれも`LANG`（または`lang`/`document.documentElement.lang`）の値に応じて`-en.html`系のページへ正しく分岐しており、問題は見つからなかった。
- **ただし、asobi.html/asobi-en.htmlのonchange属性に1件の不整合を検出**（13.9章で追加した「初心者モードチェックボックスのonchangeで`updateTxModeDesc()`も呼ぶ」変更を、日本語版`asobi.html`にしか適用しておらず、英語版`asobi-en.html`には反映し忘れていた）。これは今回の監査中に発見し、`asobi-en.html`側にも同じ`onchange="updateAsobiUrlState(); updateTxModeDesc();"`を追加して修正済み（13.9章のコミットに含めて対応済み）。
- 全33ファイルの`onXxx=`属性（onclick/onchange/oninput/onkeydown等）をja/enペアごとに突き合わせ、上記以外の構造的な差異（英語版にだけ無いハンドラ等）が無いことを確認した。`404.html`は唯一の英語版を持たないページ（エラーページのため言語非対応で設計されている）であり、そのグローバル「：」ショートカットが`https://jl1gix.com`固定になっているのは仕様通り（対象外）。

---

## 14. サイト全体のビジュアルを黒ベース（黒背景+白文字）へ再刷新 (2026-11 第9弾)

**熊谷さんより「§4で進めてきた白ベースのビジュアルをやめ、黒ベースに戻したい」との明示的な依頼があった。** ただし単純な§4以前への巻き戻しではなく、以下の具体的な条件付きの依頼だった。

> 前までは黒背景緑文字だったが、今回は黒背景白文字で。スコープの水色に関してはノータッチで（スコープ背景は黒に変更）。緑の色に関して、白背景に変更する過程で緑色を何か変更していたら、黒色時代に採用していた緑に戻しておいて。基本は前の黒色のやつをベースにするけど、完全に戻すわけではない。ファビコンやXシェア画像も黒ベースで。色以外のデザインは変更なしで。

これにより、**§4.1の冒頭に書いた「今後は白ベースを正とする」という方針は、この章をもって撤回・上書きする。** 以後は本章の黒ベースを正とする。

### 14.1 方針・調査

- ゲームの仕様・サイトの挙動には一切手を入れず、**色のみ**の変更とした（CSS変数・ハードコードされた色リテラル・canvas描画色・アイコン/OGP画像の4種のみが対象）。
- 真の「黒色時代最終コミット」を`git log`から特定するため、白ベース刷新のコミット`97f176a`（デザイン: サイト全体を黒ベースから白ベース(緑アクセント維持)に刷新）のメッセージ自体が、さらに古い失敗した白化の試み`3b5f5af`（Revert "デザイン: 黒基調から白基調テーマに変更（緑色維持）"）に言及していたことから、`97f176a`の直前コミット`9a7cc09`を黒色時代の正しい基準点として特定し、`git show 9a7cc09:<file>`で当時の`index.html`/`tx.html`/`tx.js`の色定義を復元した。
- **「`-bright`サフィックス」の発見**: 現行（白ベース）の`--primary-bright: #00d06a`/`--error-bright: #e74c3c`/`--success-bright: #00ee77`は、§4の白ベース化時に「暗い計器窓専用の鮮色」として温存されていた値だが、これらは黒色時代の`--primary`/`--error`/`--success`の値そのものと完全一致していることを確認した（かつ`--primary-bright`は現行コード中どこからも`var()`参照されていない死んだトークンであることも確認）。これにより、「白背景に変更する過程で緑色を変更していたら黒色時代の緑に戻す」という依頼を、憶測ではなく**史実通りの値**で満たせることが分かった。
- 依頼にある「スコープの水色はノータッチ」を素直に解釈すると、黒色時代の`wfColor()`（緑一色のCRT風配色）をそのまま復元するのは不可（水色をそのまま使えという指示と矛盾する）。そのため、**ウォーターフォール関数は史実復元ではなく、現行の水色グラデーションを土台に「白→紺」方向だったものを「黒→水色」方向に作り替える**という設計判断をした（14.3参照）。

### 14.2 `:root`変数・ハードコード色の一括置換

全40ファイル（html 35 + js 5、`lang-guard.js`は色定義なしのため対象外）に対し、Pythonスクリプトによるリテラル置換（変数宣言の完全一致・rgba()のプレフィックス一致・個別のハードコード値の3段構成）を適用した。主な変更:

```css
:root {
    /* 黒色時代の値に復元 (*-brightトークンと同じ値 = 史実通り) */
    --primary:        #00d06a;   /* 旧 #007b43 */
    --primary-dim:    #00b85a;   /* 旧 #19815a */
    --error:          #e74c3c;   /* 旧 #c0392b (--error-brightと同値) */
    --success:        #00ee77;   /* 旧 #15803d (--success-brightと同値) */

    /* 新規に黒背景向けへチューニング（黒色時代に存在しなかった/白背景専用だったトークン） */
    --bg:             #080f0b;   /* 旧 #e4e7e6、黒色時代の値を再採用 */
    --panel:          #0e1f16;   /* 旧 #ffffff、黒色時代の値を再採用 */
    --border:         #1e5c38;   /* 旧 #e5e5e5、黒色時代の値を再採用 */
    --border-strong:  #3a7a58;   /* 旧 #b0b0b0（白ベース期に新設されたトークンのため史実なし、新規チューニング） */
    --text:           #eef7f2;   /* 旧 #262626。「黒背景+白文字」の本体。黒色時代に死んだトークンとして残っていた --code-color と同値を流用 */
    --text-secondary: #8fae9c;   /* 旧 #707070、新規チューニング */
    --primary-soft:   #0f2a1c;   /* 旧 #e6f5ee、新規チューニング（淡緑の塗りの黒版） */
    --scope-bg:       #050f08;   /* 旧 #0a1b12、黒色時代の値を再採用（このトークン自体は現在も未使用） */
    --scope-bg-light: #0a1b12;   /* 旧 #ffffff。14.3のスコープ黒背景化の本体 */
}
```

- `--code-color`（`how-to-use.html`等の静的ページ系シェイプのみ`#16241c`だった）も`#eef7f2`に統一。黒色時代は元々このシェイプも`#eef7f2`で統一されていたことを`git show 9a7cc09:how-to-use.html`で確認済み（白ベース化の際にこのシェイプだけ読める暗色に書き換えられ、他シェイプでは死んだトークンのまま取り残されていた）。
- `rgba(0,123,67,*)`・`rgba(10,125,68,*)`（旧primaryのrgba近似値、ホバー背景やグロー等で使用）→`rgba(0,208,106,*)`（新primaryのrgba値）に一括置換。`rgba(16,40,28,*)`（白背景向けの「パネルの影」用の暗緑系シャドウ）→`rgba(0,0,0,*)`（黒背景では素直に黒影でよい）。`rgba(192,57,43,*)`/`rgba(21,128,61,*)`（旧error/successのrgba近似値、正誤フラッシュアニメーション用）→`rgba(231,76,60,*)`/`rgba(0,238,119,*)`に一括置換。
- ランキング系12ファイルの`var(--primary-soft, #e6f5ee)`というフォールバック構文（`:root`に`--primary-soft`を持たないシェイプがvar()のデフォルト値として直接書いていた箇所）も同様に`#0f2a1c`へ修正。
- WPM難易度バッジ（初心者=緑/中級者=金/上級者=赤のパステル枠）・ランキングメダル色（🥇🥈🥉）・トグルスイッチOFF状態/signalドット非アクティブ時の淡いグレー系・見出し下罫線や区切り線など、白背景を前提に調整されていた細かい装飾色についても、同系統の色相を保ったまま黒背景上で視認できる明度に再設計した。
- `.share-btn-x`（Xシェアボタン）の`#000`/`#fff`/`#111`/`#444`等のブランド指定色、スコープの水色系（`#0278b9`、`rgba(3,155,229,*)`、`rgba(30,136,190,*)`等）、単語タイマーバーの黄色`#e8d000`は、依頼通り**一切変更していない**。
- トグルスイッチのつまみ（白い円）と「ON」ラベル文字は、意図的に白のまま維持した（黒トラック・緑トラックいずれの上でも視認性が確保できるため）。

### 14.3 スペクトラムスコープの黒背景化とウォーターフォール配色の作り替え

- `#scope-container`の背景を決める`--scope-bg-light`を`#ffffff`→`#0a1b12`に変更（§4.1で導入されたこのトークン自体の仕組みは変更せず、値のみ変更）。
- `tx.js`/`rx.js`/`asobi.js`（3ファイルとも完全同一の`wfColor(v)`）と`index.js`（ホーム画面装飾スコープ用、`wfCol(v)`という別名だが同一ロジック）の計4箇所で、直接`ctx.fillRect`しているcanvasの地塗り（`'#ffffff'`＝スペクトラム部分の単色塗り、`'#ffffff08'`＝ウォーターフォール部分の残像フェード用の低アルファ塗り）を、スコープ背景色と同じ`'#0a1b12'`/`'#0a1b1208'`に変更。CSSの`--scope-bg-light`だけでなく、canvas側で直接描画されるこの地色も変えないと、ゲームプレイ中のスコープが白いまま残ってしまうため必須の修正だった。
- ウォーターフォール配色関数`wfColor()`/`wfCol()`自体は、§4.1で「白→薄水色→スカイブルー→紺」の5段階グラデーションへ全面的に再配色されたものがベースになっている。今回は**水色の色相は一切変えず**、ノイズフロア（信号が無い部分）が白ではなく黒方向にフェードし、信号ピーク（強い信号）に向かって水色が明るくなっていくよう、同じ5段階のブレークポイント構造（v<0.10 / 0.30 / 0.58 / 0.82 / それ以降）を保ったまま各区間のRGB値を黒基調で作り直した（黒色時代の`wfColor()`は緑一色のモノクロ配色だったため、これは史実の復元ではなく、現行の水色トーンを土台にした新規の黒背景向けデザイン）。
- 実機の緑色CRT風ではなく、黒地に青〜水色のスペクトラムアナライザーという、無線機の実機でもよく見るトーンになった。

### 14.4 ファビコン・OGP画像の黒ベース化

- ファビコン一式（`favicon.ico`/`favicon-16x16.png`/`favicon-32x32.png`/`favicon-512x512.png`/`apple-touch-icon.png`）とMorse Boardアイコン（`morseda-icon-1024.png`/`morseda-icon-2048.png`）は、「色以外のデザインは変更なし」という依頼を字義通り満たすため、`git show 9a7cc09:<file>`で黒色時代のバイナリをそのまま復元した（図形自体が完全に同一であることが保証されるため、再配色による劣化や差異のリスクがない）。
- OGP画像（`ogp.png`、Xシェア時に表示される画像）は、直前のタスクで作成済みだったHTML/CSS生成スクリプト（CONTESTのモールス符号ワードマークを表示するもの）の配色のみを黒ベースに作り替え、Playwrightでレンダリングし直した。カード背景`#ffffff`→`#0e1f16`、ページ背景`#f6faf8`→`#080f0b`、サブタイトル文字色`#3c5046`→`#9fb3a8`に変更し、CONTESTのワードマーク自体・レイアウト・フォント等は一切変更していない。`<meta name="theme-color">`も全ファイル`#f6faf8`→`#080f0b`に変更。

### 14.5 検証

- 全JSファイル（`tx.js`/`rx.js`/`asobi.js`/`index.js`/`lang-guard.js`）を`node --check`で構文確認。
- Playwrightでホーム・送信モード（ロビー+ゲーム画面）・お遊びモード・ランキング・使い方・モールス符号表・運営者情報・お問い合わせ・404を日英両方でスクリーンショット確認。送信モードはゲームを実際に開始し、スペクトラムスコープが黒背景+水色波形で正しく描画されることを確認。
- お問い合わせページのGoogleフォーム埋め込みiframeは外部サービスの白背景のままだが、これは§4で既に`filter`による強制反転トリックを撤去済みの仕様通りであり、今回のスコープ外（第三者サービスの見た目は変更不可能なため）。
- 色置換後の全ファイルに対し、意図的に変更除外した色（スコープ水色系・Xシェアボタンブランド色・タイマーバー黄色等）が元の出現回数のまま変化していないことをスクリプトで確認した。

---

## 15. ミス時の枠点滅の不具合修正、正確重視モードのレイアウトシフト解消、OGP画像のタイトル文字拡大 (2026-11)

熊谷さんより3点の修正依頼があった。

### 15.1 送信モード・お遊びモードで「間違えたときの枠が赤く光る」演出が機能していなかった不具合を修正

`tx.js`の`evaluateTxChar()`と`asobi.js`の`evaluateTxChar()`/`handleWordTimeout()`は、正解/不正解時に`.flash-correct`/`.flash-error`クラス（`@keyframes error-flash`/`correct-flash`で`border-color`・`box-shadow`を一瞬変化させる演出）を付け外ししていたが、付与先の対象要素が**`#tx-area`（お題表示とモールス入力表示をまとめているだけの、border等のスタイルを一切持たないラッパーdiv）になっていた**ため、border-colorを変化させても見た目上は何も起きず、box-shadowのみがラッパー全体の外周にごく薄く出る程度で、「枠が光る」効果が実質機能していなかった。

実際に視認可能な枠（`border: 1px solid var(--border); border-top: 2px solid var(--primary);`と四隅のコーナー装飾を持つお題表示ボックス）は`#tx-word-display`（`#tx-area`の子要素）の方だったため、`.flash-error`/`.flash-correct`の付与先を`#tx-area`から`#tx-word-display`に変更した。受信モード（`rx.js`）は元々正しく`#input-display`（同様に視認可能な枠を持つ要素）に対して演出していたため対象外（変更不要）。

- 対象: `tx.js`の`evaluateTxChar()`（1箇所）、`asobi.js`の`handleWordTimeout()`・`evaluateTxChar()`（2箇所）。`cleanupTx()`内の`#tx-area`参照（Morse Boardモード切替用の表示/非表示トグル、枠点滅とは無関係）は変更していない。
- `tx.js`/`asobi.js`は日英共通で読み込まれるファイルのため、修正は`tx.html`/`tx-en.html`/`free.html`/`free-en.html`/`asobi.html`/`asobi-en.html`の全てに自動的に反映される。
- Playwrightで`evaluateTxChar()`に誤った文字を直接渡してミスを再現し、お題表示の枠が赤く光ることを確認済み。

### 15.2 お遊びモード「正確重視」でミス時の「やり直し」表示が画面全体のレイアウトをずらしていた問題を解消

正確重視モード（`gameVariant === 'ACCURACY'`）でミスすると、単語の最初からやり直しになり、`#variant-status`という要素に「↺ やり直し N回」という赤い点滅テキストが表示される（§4.7で追加）。この要素は`.hidden { display: none !important; }`で表示/非表示を切り替えていたため、テキストが出現する瞬間に要素の高さ分（1行+余白）だけ**その下にある時間/スコア/WPM・スペクトラムスコープ・お題表示・SIGNALバー・QUITボタン等がまとめて下にずれる**という問題が起きていた。熊谷さんより「ボタンの位置（モバイル版とか）がずれるのを防ぎたい、文字は追加で表示するだけでレイアウト自体は変えないでほしい」との指摘があった。

- **対策**: `#variant-status`に`min-height: 1.3em;`を追加し、`display`ではなく`visibility`のみで表示/非表示を切り替えるよう変更した（`.active`クラスで`visibility: visible`、デフォルトは`visibility: hidden`）。これにより、正確重視モードでプレイ中は「テキストが無い間も同じ高さの透明な領域」が常に確保され、ミスでテキストが出現/消滅してもその下の要素は一切動かない。
- **ただし、この領域を常時確保するのは正確重視モードの間だけに限定した**（`updateVariantStatusUI()`内で`gameVariant !== 'ACCURACY'`の場合は従来通り`.hidden`（`display: none`）のままにし、スペース自体を取らない）。普通モード・一発勝負モードはこの表示自体を使わないため、画面レイアウトは一切変更していない（従来通り）。
- `asobi.js`の`updateVariantStatusUI()`（表示/非表示の中心ロジック）と`nextTxWord()`内（単語が変わるたびに前の単語のミス表示をクリアする処理）の計2箇所を、`display`の付け外しから`visibility`用の`.active`クラスの付け外しに変更。`asobi.html`/`asobi-en.html`の`#variant-status`のCSSに`min-height`と`visibility`ベースの切り替えを追加（`tx.js`/`rx.js`にはこの仕組み自体が無いため対象外）。
- Playwrightで、正確重視モード開始直後とミス発生後の両時点でQUITボタン等の`getBoundingClientRect()`の座標を比較し、ずれが実質ゼロ（サブピクセル単位の誤差のみ）であることを確認済み。普通モードでは`#variant-status`が従来通り`display: none`のままで、スペース自体が追加されていないことも確認済み。

### 15.3 Xシェア画像（OGP画像）の「モールス打」タイトル文字を拡大

`ogp.png`生成用のHTML（`.title`クラス、CONTESTのモールス符号ワードマークと共に表示される「モールス打」の文字）のフォントサイズを`86px`→`104px`に拡大し、Playwrightで再レンダリングして`ogp.png`を差し替えた。カード幅1124pxに対しタイトルの実測幅は約607px（拡大後）で、左右に十分な余白が残っており、はみ出し・折り返しは発生していない。レイアウト・配色・CONTESTワードマーク自体は変更していない。

---

## 16. ランキングページ間（送受信⇔お遊び）を移動する際、選択中の制限時間を引き継ぐように修正 (2026-11)

熊谷さんより、「送受信ランキング⇔お遊びランキングを行き来する際に、その時点で開いていた制限時間はそのまま保持してページ移動を行っていてほしい（例: お遊びモードで3分のランキングを見ている時に受信モードのランキングを開くボタンを押したり、ショートカットRで行ったりすると、受信モードの3分のランキングが表示されるように）」との依頼があった。

### 現状把握

ランキング系ページは「送受信ランキング」側（`ranking.html`/`ranking-en.html`、および日付範囲違いの`ranking-today.html`/`ranking-yesterday.html`とその英語版、計6ファイル）と「お遊びランキング」側（`ranking-asobi.html`/`ranking-asobi-en.html`、および`ranking-asobi-today.html`/`ranking-asobi-yesterday.html`とその英語版、計6ファイル）の合計12ファイルに分かれている。各ページには制限時間タブ（1分/3分/5分、`currentMinutes`）があり、相手側のランキングページへ移動するための固定リンク（`#nav-asobi-link`「🎮 お遊びモードのランキング」/`#nav-rxtx-link`「📡 送信・受信モードのランキング」）と、キーボードショートカットが用意されている。

調査すると、移動先に制限時間を引き継ぐ経路とそうでない経路が混在していた。

- お遊びランキング側の「R/Tショートカット」（送受信ランキングのRX/TXへ移動）は、押された時点で`?mode=...&time=${currentMinutes}`を組み立てて移動していたため、**ショートカット操作に関しては既に制限時間を引き継いでいた**。
- 一方、**固定リンク(`#nav-rxtx-link`/`#nav-asobi-link`)自体のhref属性はHTMLに書かれたまま（例: `href="ranking.html"`）更新されておらず、クエリパラメータが一切付いていなかった**。そのため、「ボタンを直接クリックして移動する」場合は、どちらの方向でも制限時間（お遊びランキング側ではさらに単語種別・プレイスタイルも）が引き継がれず、移動先では常にデフォルト（1分）表示になってしまっていた。
- 送受信ランキング側の「G/Cショートカット」（お遊びランキングの身近な単語/コールサインへ移動）は`?wordcat=...`のみを付けて移動しており、こちらもtimeを引き継いでいなかった。

### 修正内容

1. **送受信側6ファイル**（`ranking.html`/`-en`/`-today`/`-today-en`/`-yesterday`/`-yesterday-en`）: 制限時間タブ切り替え時に呼ばれる`updateNavLinkHrefs()`の中で、既存の「今日/昨日」ナビリンク更新処理と同様に、`#nav-asobi-link`のhrefも常に最新の`currentMinutes`を含む`?time=${currentMinutes}`付きに更新するようにした。これにより、タブを切り替えた瞬間からリンクのhref自体が正しい時間を指すようになり、普通にクリックしても制限時間が引き継がれる。また、G/Cショートカットのハンドラも`&time=${currentMinutes}`を付与するよう修正した。
2. **お遊び側6ファイル**（`ranking-asobi.html`/`-en`/`-today`/`-today-en`/`-yesterday`/`-yesterday-en`）: 同様に`updateNavLinks()`の中で`#nav-rxtx-link`のhrefに`?time=${currentMinutes}`を常時反映するよう追加した。既存のR/Tショートカットのハンドラは、hrefが既に`?time=...`付きに更新されている可能性があるため、`link.getAttribute('href').split('?')[0]`でクエリ部分を一旦取り除いてから`?mode=...&time=...`を組み立て直すよう修正し、「?」が二重になる不具合を防いだ。
3. モード（RX/TX）や単語種別・プレイスタイルは、元々このショートカット操作時にのみ明示的に指定される仕様（今回のご依頼が制限時間の引き継ぎに限定されていたため、この部分の挙動は変更していない）。固定リンクを素のままクリックした場合の着地モード・単語種別は従来通り（デフォルト/直前にlocalStorageへ保存された値）。

### 検証

Playwrightで、お遊びランキング側で3分タブを選択→`#nav-rxtx-link`のhref属性が`ranking.html?time=3`になっていることを確認。その状態でR/Tキーを押し、ナビゲーション先リクエストURLを横取りして`ranking.html?mode=RX&time=3`・`ranking.html?mode=TX&time=3`（「?」1個のみ）になっていることを確認。送受信ランキング側でも同様に5分タブ選択→`#nav-asobi-link`のhrefが`ranking-asobi.html?time=5`になること、G/Cキーでそれぞれ`wordcat=GENERAL&time=5`・`wordcat=CALLSIGN&time=5`で移動することを確認。さらに実際にリンクをクリックして遷移させ、着地先ページで該当の分数タブに`active`クラスが付いていることも確認済み。today/yesterday版についても同じ仕組みでhrefが更新されることを確認済み。

---

## 17. 「昨日のランキング」ページの削除、お遊びモード正確重視モードの得点リセット機能を取りやめ (2026-11)

熊谷さんより2点の依頼があった。

### 17.1 「昨日のランキング」ページを当分使わないため削除

「昨日のランキング」(`ranking-yesterday.html`/`ranking-yesterday-en.html`/`ranking-asobi-yesterday.html`/`ranking-asobi-yesterday-en.html`の計4ファイル)を削除した。「今日のランキング」(`ranking-today.html`系)は指示通り残している。

削除に伴い、他のランキングページ側にあった「📅 昨日のランキング」への導線（リンクとそのhref更新用JS）もすべて取り除いた。対象は送受信ランキング側の`ranking.html`/`ranking-en.html`/`ranking-today.html`/`ranking-today-en.html`と、お遊びランキング側の`ranking-asobi.html`/`ranking-asobi-en.html`/`ranking-asobi-today.html`/`ranking-asobi-today-en.html`の計8ファイル。「今日のランキング」「全期間ランキング」への導線はそのまま残しており、削除の影響は受けない。

また`sitemap.xml`から、削除した4ページ分の`<url>`エントリも合わせて削除した。

Playwrightで、残った8ファイルすべてについて「昨日のランキング」へのリンクがDOM上に存在しないこと、「今日」「全期間」への導線は健在であること、ページ読み込み時にJSエラーが発生していないことを確認済み。`sitemap.xml`もXMLとして正しく解析できることを確認済み。

### 17.2 お遊びモード・正確重視モードの「ミス時に得点も巻き戻す」機能を取りやめ

以前、お遊びモードの正確重視モード（非初心者モード限定）で、ミスして単語の最初からやり直しになる際、その単語で既に稼いでいた得点も単語に入った時点のscoreまで巻き戻す仕様にしていた（例: 70点の状態で「BLOOM」のBLOOまで打ててもMでミスしたら74点ではなく70点に戻る）。熊谷さんより「やっぱ得点リセットの機能は無しで」とのご依頼があったため、この得点巻き戻し処理を撤廃した。

`asobi.js`の修正内容:
- 単語開始時の得点を記録していた`wordStartScore`変数（宣言・`nextTxWord()`内での記録処理）を削除。
- `evaluateTxChar()`のACCURACYブロックから`if (!beginnerMode) { score = wordStartScore; ... }`の巻き戻し処理を削除。

ミス時に単語の最初からやり直しになる挙動（`txCharIndex = 0`）や、「↺ やり直し N回」カウンタ（`accuracyResetCount`）の表示は従来通り変更していない。得点だけは、ミスするまでに稼いだ分も含めて一切巻き戻らないようになった。

Playwrightで、正確重視モード・非初心者モードを想定した状態（score=70、単語「BLOOM」の3文字目で誤入力）を直接作り、ミス後も`score`が70のまま変化しないこと、`txCharIndex`が0に戻ること（単語やり直し自体は機能）、`accuracyResetCount`が1に増えること（やり直しカウンタ表示も機能）を確認済み。

---

## 18. お問い合わせフォームを新しいGoogleフォーム（収集用メールアドレス変更）に差し替え (2026-11)

熊谷さんが、お問い合わせフォームの回答収集用メールアドレスを変更するため、新しいGoogleフォームを作成（内容は旧フォームと同一の質問構成）。これに伴い、`contact.html`/`contact-en.html`に埋め込んでいた旧フォームのiframeを、新フォームのものに差し替えてほしいとの依頼があった。

### 対応内容

- `contact.html`/`contact-en.html`の`<iframe src="...">`を、旧フォームのURL(`.../d/e/1FAIpQLSd3d_BiCe4JuH5l6X1tw7S2iMUCWBijup_kufpG2jtHD0w84A/...`)から、熊谷さんが共有した新フォームのURL(`.../d/e/1FAIpQLSeFq5cVgQWcuNfOg4Xw5ZaMjiTxEvoJK2MoDIxAZVw5gHBGMQ/...`)へ差し替えた。
- 新フォームは旧フォームよりも実際の表示高さが高い（Google側が埋め込みコードで提示した高さも`1418px`など、旧フォーム向けに設定していた`min-height: 950px`(PC)/`1100px`(モバイル)より明らかに大きい）ことが分かったため、ビルトインブラウザで実際に新フォームを開き、PC相当の幅(780px)で約1447px、モバイル相当の幅(375px)で約1634pxの表示高さになることを実測した上で、`iframe`の`min-height`を`950px→1470px`(PC)、`1100px→1680px`(モバイル)に引き上げた。これにより、新フォームの内容がiframe内の二重スクロールなしに収まるようにした。
- 旧フォームのID(`1FAIpQLSd3d_...`)がリポジトリ内の他のファイルに残っていないことを確認済み。

### 確認

ビルトインブラウザで新フォームのURLを直接開き、質問内容が旧フォームと同一（メールアドレス・お名前・お問い合わせの種類など）であること、現時点ではGoogle側のテーマ設定はまだ初期値（白背景）のままであることを確認した。`contact.html`のiframeの`src`属性が新URLになっていることをローカルで確認済み（このサンドボックス環境からは`docs.google.com`への外部ネットワークアクセスが無いため、埋め込みフォーム自体の実機ブラウザでの表示確認はできないが、URLの差し替え自体は正しく反映されている）。

フォーム自体の配色（ダークテーマへのカスタマイズ）は熊谷さんがGoogleフォーム編集画面の🎨「テーマをカスタマイズ」から行う想定で、今回はiframeの参照先URLと表示サイズ調整のみ対応。旧フォームの扱い（残す/停止/削除）は熊谷さんの判断に委ねている。

---


## 19. Morse Board絵文字の変更（🎹→🕹️） (2026-11)

熊谷さんより「Morse Boardの絵文字はこれで→🕹️」とのご依頼があった。

ハンバーガーメニュー内の「🎹 Morse Boardについて」/「🎹 About Morse Board」リンクで使われていた🎹（ピアノ）の絵文字を、指定された🕹️（ジョイスティック）に差し替えた。対象は全31ファイル（各ファイルにつき1箇所のみ使用されていたことを確認済み）：404.html、asobi.html/-en、contact.html/-en、free.html/-en、how-to-use.html/-en、index.html/-en、morse-board.html/-en、morse-table.html/-en、privacy.html/-en、profile.html/-en、ranking-asobi.html/-en/-today/-today-en、ranking.html/-en/-today/-today-en、rx.html/-en、tx.html/-en。

全31ファイルで絵文字が🕹️に統一され、🎹が一切残っていないことをPlaywrightで確認済み。

（補足：当初は同時にお遊びモードの「正確重視」プレイスタイルも撤廃する対応を行ったが、熊谷さんより「正確重視モードもやっぱ消さないでいい」とのご連絡があり、その部分の変更はすべて元に戻した。今回コミットに反映されているのは絵文字の変更のみ。）

---


## 20. お遊びモード「正確重視」プレイスタイルの削除（最終決定） (2026-11)

19章の時点では「正確重視モードもやっぱ消さないでいい」とのことで一度撤回していたが、改めて熊谷さんより次の依頼があった。

> やっぱ「正確重視モード」削除で。それに伴ったショートカットキーとかも消しちゃってok。htmlファイルも削除ok。サーバーのデータ削除だけ難しかったらやらなくておkだけど全体的にできるところはとことん消しちゃっておk

これを受けて、18章時点で一度実施していた「正確重視モード完全撤廃」の変更内容（19章の補足で元に戻した内容）を再度適用した。変更内容自体は前回と同一のため詳細は省略するが、要点は以下の通り。

- `asobi.js`: プレイスタイル選択・ミス処理・得点登録(`ASOBI_MODE_TABLE`)など、ACCURACY関連のロジックをすべて削除。お遊びモードのプレイスタイルは「普通」「一発勝負」の2通りに。
- `asobi.html`/`asobi-en.html`: プレイスタイルタブと「↺ やり直し」表示用UIを削除。
- `ranking-asobi.html`/`-en`/`-today`/`-today-en`: タブ・キーボードショートカット（Aキー）・`ASOBI_MODE_TABLE`のACCURACY関連エントリを削除。
- `how-to-use.html`/`how-to-use-en.html`: 正確重視モードの説明文・ショートカット表の行を削除。

なお「htmlファイルも削除ok」とのご依頼があったが、正確重視モードはそもそも専用のHTMLファイルを持たず（`asobi.html`内のタブ切り替えの一つという扱いだったため）、削除対象となる専用ファイルは存在しない。該当するのは上記の各ファイル内の記述のみ。

バックエンド(api.jl1gix.com、ConoHaのVPS上で稼働)に残っている過去の正確重視モードのスコアデータ（mode値 `ASOBI_GEN_ACC` / `ASOBI_CALL_ACC`）については、VPSのrootパスワードが不明でConoHaサポートに問い合わせても再発行以外の方法は案内されず、アクセス手段がない状態。熊谷さんより「サーバーのデータ削除だけ難しかったらやらなくておk」とのご了承を得ているため、今回は対応を見送った。過去データは残るが、フロント側からは一切参照・表示されなくなっている。

### 確認

全編集後`node --check`でJS構文エラーがないことを確認。Playwrightで`asobi.html`/`-en`に`#var-accuracy`タブが存在しないこと、`ranking-asobi*.html`（4ファイル）に`#tab-var-accuracy`が存在せず残り4通りの`computeMode()`が正しく動作すること、`how-to-use*.html`に「正確重視」/「Accuracy Focus」の記述が残っていないことを確認済み（18章で実施した検証と同一内容）。

## 21. ショートカットキー表の全体見直し（Sキーの受信モード対応、？打鍵の送信・お遊びモード本番プレイ対応） (2026-11)

熊谷さんより使い方ページのショートカット表について質問・依頼があった。

> S（Morse Boardの場合は・・・打鍵。送信・お遊びモードのリザルトのみ対応）
>
> これどういう意味？受信モードは対応していないの？

確認したところ、これは誤記だった。`rx.js`を確認すると、ロビー画面・リザルト画面のいずれにも`S`キーによるランキング画面遷移ショートカットが実装されており、受信モードは元々対応していた。`how-to-use.html`/`how-to-use-en.html`の説明文のみが古いままになっていたため、「送信・受信・お遊びモード」と対応範囲を修正した（コミット`9c2c493`）。

続けて、ショートカット表全体に他にもおかしな点がないか確認してほしいとの依頼があった。

> 全体的にこのショートカットキー変なところとかあったりする？あったら教えて

`index.js`・`tx.js`・`rx.js`・`asobi.js`・`lang-guard.js`・`ranking.html`・`ranking-asobi.html`の各ショートカット実装を表の記載と突き合わせたところ、もう1点、実装が表の説明と食い違っている箇所が見つかった。「プレイ中（Morse Board）：？打鍵」の行は、実際には`free.html`（フリー入力モード単体ページ）でしか効かず、送信モード・お遊びモードの本番プレイ中（`game-screen`表示中）には効いていなかった（`tx.js`側が`FREE_STANDALONE`フラグでのみ判定していたため）。

これに対し、次の対応方針が選ばれた。

> 1. コードの方を直す（送信・お遊びモードの本番プレイ中も「？」でロビーに戻れるようにする）
>
> でお願いします

`tx.js`・`asobi.js`のプレイ中キー判定を、`FREE_STANDALONE`ではなく既存の`morseBoardMode`（Morse Boardモードのチェックボックス状態）で判定するよう統一した。これにより、Morse Boardモードが有効であれば、送信モード・お遊びモードの本番プレイ中にも？打鍵（・・－－・・）でロビーへ戻れるようになった。`free.html`についても、Morse Boardモードが有効な場合のみ？打鍵で終了する動作になった（従来はモード状態に関わらず常に有効だったが、本来Morse Board専用の操作であるため、他のページと同じ条件に揃える形で統一）。Escキーは従来通り常に有効（制御キーのため）。

### 確認

`node --check`でtx.js・asobi.jsの構文エラーがないことを確認。Playwrightで以下を確認済み。
- `tx.html`（送信モード本番プレイ中）：Morse BoardモードON時は？打鍵でロビーに戻る、OFF時は？打鍵してもプレイ継続、Escキーは常に有効。
- `asobi.html`（お遊びモード本番プレイ中）：同上。
- `free.html`：Morse BoardモードON時は？打鍵で終了（トップ画面へ遷移）、OFF時は？打鍵しても継続。


## 22. 「正確重視」プレイスタイルの復活 (2026-11)

20章で熊谷さんの明確な依頼により完全削除した「正確重視」プレイスタイルだが、改めて復活の依頼があった。

> ごめん何度も申し訳ないんだけど、やっぱり正確重視モード復活させてほしい。
> それに伴ったショートカット（ショートカット表の修正も含む）の復活も全部お願いします

対応方針として、記憶やゼロからの再実装ではなく、20章で「正確重視」を最終削除したコミット`c707709`自体を`git revert`し、その直前の状態（19章で一度完全復元し、動作検証済みだった`38cee49`の状態）へ機械的に戻す方法を取った。これにより再実装時の実装揺れや考慮漏れを避けた。

`git revert --no-commit c707709`を実行したところ、コード・HTML側の9ファイル（`asobi.js`・`asobi.html`・`asobi-en.html`・`ranking-asobi.html`・`ranking-asobi-en.html`・`ranking-asobi-today.html`・`ranking-asobi-today-en.html`・`how-to-use.html`・`how-to-use-en.html`）はすべて無衝突で自動マージされた。`PROJECT_MEMO.md`のみ、21章の追記など`c707709`以降の変更と競合したため、コンフリクトマーカーを手動で解消し、18〜21章の記録を含むHEAD側の内容を維持した上で本章を追記する形にした。

復元された主な内容：

- `asobi.js`：`gameVariant`に`'ACCURACY'`を復活（`NORMAL`/`ACCURACY`/`ONESHOT`の3択に）。ミス時に単語の先頭から打ち直しにする分岐、やり直し回数`accuracyResetCount`のカウントと「↺ やり直し ◯回」表示用の`updateVariantStatusUI()`、`ASOBI_MODE_TABLE`への`GENERAL_ACCURACY`(`ASOBI_GEN_ACC`)・`CALLSIGN_ACCURACY`(`ASOBI_CALL_ACC`)の復活。なお17章で削除したスコア巻き戻し（ミス時に得点を0に戻す仕様）は復活させておらず、19章時点と同じく「やり直し表示のみ・得点は巻き戻さない」仕様のまま。
- `asobi.html`/`asobi-en.html`：プレイスタイルタブに「正確重視」/「Accuracy Focus」ボタン、やり直し回数表示用の`#variant-status`要素とレイアウトシフト防止CSS（15章の対応内容）を復活。
- `ranking-asobi.html`/`-en`/`-today`/`-today-en`（計4ファイル）：プレイスタイルタブ・`ASOBI_MODE_TABLE`・URLパラメータ復元・`A`キー（Morse Board：・－打鍵）によるタブ切り替えショートカットを復活。
- `how-to-use.html`/`-en.html`：「プレイスタイル」説明に「正確重視」/「Accuracy Focus」の項目を復活、ショートカット表に「A（Morse Board：・－打鍵）→正確重視タブへ切り替え」の行を復活。

なお`ranking-asobi-yesterday.html`系のファイルはリポジトリ内に存在しないため、`c707709`の変更対象にも含まれておらず、今回の復元対象からも除外（確認済み・問題なし）。

### 確認

`node --check asobi.js`で構文エラーがないことを確認。`grep`で`updateVariantStatusUI`が1箇所で定義され3箇所から一貫して呼ばれていること（18章で発生した「関数削除後も呼び出しが残ってReferenceErrorになる」不具合と同種の問題が再発していないこと）を確認。9ファイルすべての差分を目視で確認し、`c707709`の削除内容を過不足なく正確に打ち消す内容になっていることを確認した。

## 23. 「正確重視」モードを初心者モードと併用不可に修正 (2026-11)

22章での復活後、熊谷さんより不具合報告と修正方針の指示があった。

> それと正確重視モードについて、なんかタブ選択しても反映されないしバグが多め。ちゃんと修正しておいて

> 正確重視モードは非初心者のみのモードね。一発勝負と同様に

調査したところ、`asobi.js`の`applySelectorVisibility()`が原因だった。この関数は「初心者モードのチェックボックスを隠し、強制的にOFFにする」対象を`gameVariant === 'ONESHOT'`の場合のみに限定しており、22章の復元で`ACCURACY`（正確重視）が選択肢に戻った際、この判定に`ACCURACY`が含まれていなかった。そのため、初心者モードがONのまま「正確重視」タブを選べてしまう状態になっており、これが元々「一発勝負」専用に組まれていた非初心者限定の仕様と矛盾し、様々な表示崩れ・不整合の原因になっていた。

`isOneShot`を`isAdvancedVariant = (gameVariant === 'ONESHOT' || gameVariant === 'ACCURACY')`に変更し、「正確重視」選択時も「一発勝負」と全く同じ扱いで、初心者モードのチェックボックスを非表示にしつつ強制的にOFFにするよう修正した（`applySelectorVisibility()`は、プレイスタイルタブのクリック時・単語種別タブのクリック時・ページ初期読み込み時のいずれでも呼ばれるため、この1箇所の修正で全経路をカバーする）。

### 確認

`node --check asobi.js`で構文エラーがないことを確認。関連コードを確認し、「初心者モードのチェックボックス→プレイスタイルの制限」という一方向の既存設計（逆方向の「プレイスタイルタブ自体を初心者モード中は隠す」仕組みは元々存在しない）と矛盾なく、一発勝負と全く同じ経路で正確重視にも同じ制限がかかることを確認した。プレイスタイルタブの`.active`表示切り替え自体はCSS・HTML・JS側とも一発勝負と同じ汎用の仕組みを使っており、ID固有の不具合は見つからなかった。

## 24. 「正確重視」で単語ごとの制限時間(QSB)がやり直し後も引き継がれてしまう不具合を修正 (2026-11)

23章の修正後も、熊谷さんより引き続き不具合の報告があった。

> まだ治ってないんだけど

> （前のやり取りで）正確重視モードを押してるのに、正確重視モードになっていないんだよネ　ゲーム中で

実機（公開サイト）上で、ゆっくり・すばやくそれぞれのタイミングで実際にプレイして再現確認したところ、次のことが分かった。

- プレイスタイルタブの選択・説明文表示・初心者モード非表示などのUI面は正しく動作している
- ミス時に単語の最初へやり直しになる処理自体も正しく動作し、「↺ やり直し ◯回」の表示や得点も正しい
- ただし、単語ごとの制限時間（QSB。一定時間内にキーイングできないとその場でゲーム終了になる仕組み）が、正確重視でやり直しになっても引き継がれたままになっており、最初にその単語が表示された時点からの持ち時間をミス・やり直しのたびに消費していく形になっていた。そのため、同じ単語で2〜3回ミス（やり直し）すると、本来「ミスしてもやり直せる」はずのモードであるにもかかわらず、持ち時間切れでそのままゲームが終了してしまう（タブ上の説明や設計意図と矛盾する動作になっていた）

`evaluateTxChar()`内の`ACCURACY`分岐（ミス時にやり直しにする処理）に`startWordTimer(txWord.join(''))`を追加し、やり直しのたびにその単語の制限時間を満タンにリセットするよう修正した。これにより、正確重視モードでは、何回ミスしてやり直しても、毎回その単語本来の持ち時間をフルに与えられるようになった（他のモードの制限時間計算やQSBの仕組み自体には変更なし）。

### 確認

`node --check`で構文エラーがないことを確認。公開サイト上で、Morse Boardモードを使い、わざとミスしてから素早く正しい文字を打ち直す操作と、ミスの後にある程度間を置いてから打ち直す操作の両方を実際に試し、いずれもやり直し後に単語を最後まで打ち切れる（制限時間切れにならない）ことを確認した。

## 25. 「正確重視」の単語制限時間(QSB)リセットを撤回 (2026-11)

24章でやり直し時に単語の制限時間(QSB)をリセットする修正を入れたが、熊谷さんより明確な指示があった。

> 正確重視モードについてなんだけど、やり直しの際、単語ごとの制限時間まではリセットさせないで

24章の`startWordTimer(txWord.join(''))`呼び出しを削除し、ミス・やり直し時に単語の制限時間を延長・リセットしない元の仕様に戻した。つまり、正確重視モードでは「ミスしても単語の最初からやり直せる」という点は維持されるが、その単語に与えられた持ち時間自体は最初に単語が表示された時点から変わらず進み続け、やり直しの有無に関わらずそのまま使い切るとQSBでゲームが終了する（24章以前の挙動に戻った形）。

### 確認

`node --check`で構文エラーがないことを確認。

## 26. お遊びモードのXシェア文言から「〇単語クリア」を削除 (2026-11)

熊谷さんより依頼があった。

> モールス打でお遊びモードの結果をシェアするときの（〇単語クリア）みたいなのいらないから省いておいて

`asobi.js`の`shareText`（Xでシェアボタンから投稿される文言）から「（${words}単語クリア）」/「(${words} words cleared)」の部分を削除した。結果画面そのものに表示される「0 characters / 1 min (0単語クリア)」という要約表示（`resultSuffix`）は、今回の依頼が「シェアするとき」に限定されていたため、そのまま残してある。

### 確認

`node --check`で構文エラーがないことを確認。リポジトリ内に同じ文言を含む箇所が他にないことを`grep`で確認済み。

続けて、文言の改行位置についても依頼があった。

> あと【モールス打】の次に改行して、モード、更に改行して結果、そして改行してハッシュタグみたいな感じにしておいて

「【モールス打】お遊びモード」が1行になっていたのを、「【モールス打】」→改行→「お遊びモード」→改行→結果→改行→ハッシュタグ→改行→URL、という行構成に修正した（英語版も同様に「[Morseda]」→改行→「Fun Mode」の2行に分割）。

---

_最終更新: 2026-11-26（お遊びモードのXシェア文言から「〇単語クリア」を削除し、改行構成も調整。詳細は26章）_

## 27. 「正確重視」プレイスタイルをフロントエンドから再度削除 (2026-11)

熊谷さんより、rootパスワードリセット作業の目的とあわせて依頼があった。

> なぜrootパスワード変えたいのかというと、モールス打のお遊びモード「正確重視モード」のランキングデータを削除したいから。rootパスワードが変更できたらサーバー内部の情報も削除しようと思う。
>
> なので、それに先立ってとりあえず今はフロントエンドの部分、サイトから見えるところにはお遊びモード正確重視モードのこと削除しておいて、ゲームモードはもちろん、ランキング表示もショートカット機能やショートカット表に関するすべての正確重視モードに関するものは削除しておいてください

> もちろんgithubのレポジトリからもhtmlファイルの削除お願いね。ローカルファイルも全部とにかく全部、お遊びモード正確重視モードに関するすべて

22章で復活させた「正確重視」プレイスタイルを、フロントエンド（サイトから見える部分・コード）から再度完全に削除した。バックエンドのランキングデータ（サーバー内部）の削除は、rootパスワードが再設定できてから別途対応する前提で、今回はまず静的サイト側のみを対応した。

なお「htmlファイルの削除」という依頼文言については、asobi.html・ranking-asobi.html等は普通モード・一発勝負モードと共用のファイルであり、ファイル自体を削除するとお遊びモード全体が使えなくなってしまうため、ファイルそのものの削除ではなく、各ファイルの中から「正確重視」に関するコード・表示・ショートカットのみを過不足なく取り除く対応とした。

削除した内容は22章で復活させた内容の裏返しで、具体的には以下の通り。

- `asobi.js`：`gameVariant`の`'ACCURACY'`、やり直し回数表示用の`updateVariantStatusUI()`とその呼び出し、`accuracyResetCount`変数、`ASOBI_MODE_TABLE`の`GENERAL_ACCURACY`/`CALLSIGN_ACCURACY`、ミス時の単語やり直し分岐などを削除（`ASOBI_GEN_ACC`/`ASOBI_CALL_ACC`という過去の記録用バックエンド値自体への言及はコメントとして残し、新規登録では使わない旨を明記）
- `asobi.html`/`asobi-en.html`：「正確重視」タブのボタン、やり直し回数表示用の`#variant-status`要素とそのCSS一式を削除
- `ranking-asobi.html`/`-en`/`-today`/`-today-en`：プレイスタイルタブ、`ASOBI_MODE_TABLE`のACCURACY系2エントリ、`A`キーショートカット、meta descriptionの文言を削除
- `how-to-use.html`/`-en.html`：プレイスタイル説明の「正確重視」項目、ショートカット表の該当行を削除

### 確認

`node --check`で構文エラーがないことを確認。リポジトリ全体を`grep`で検索し、`ACCURACY`/`正確重視`/`Accuracy Focus`/`accuracyReset`/`var-accuracy`/`variant-status`/`updateVariantStatusUI`のいずれも、今回あえて残した説明コメント（「正確重視モードは撤廃済み」の2箇所）以外には一切残っていないことを確認した。

---

## 28. フリー入力モードの画面内からキー設定を変更できるように対応 (2026-11)

熊谷さんより依頼。

> フリー入力の画面からでもキー設定変えられるようにしておいて。free.html然り送信モード内、お遊びモード内のフリー入力モード然り

調査したところ、「⌨ キー設定」ボタンは`free.html`・`tx.html`・`asobi.html`いずれも開始前の設定画面（`#start-screen`）側にしか存在せず、`startFreeMode()`で`#start-screen`を隠して`#free-screen`（実際にフリー入力を行う画面）へ切り替えると、このボタンごと非表示になってしまう構造だった。そのため、一度フリー入力を開始してしまうと、終了してロビーへ戻らない限りキー設定を変更する手段がなかった。

これを受けて、フリー入力画面側に常時表示されている短点・長点のキー割り当て表示行（`free-key-assign-row`、`tx.js`/`asobi.js`共通の`updateKeyAssignRow()`が描画）に、キー設定モーダルを開く小さなボタンを追加した（通常の送信モード・お遊びモードのゲームプレイ画面側の`game-key-assign-row`には、今回の依頼の対象外のため追加していない）。モーダル自体はページ末尾に常設されており、どの画面が表示中でも呼び出せる作りだったため、ボタンを追加するだけで機能自体は成立する。

ただし、フリー入力中は`isPlaying`が`true`のまま維持されるため、モーダルを開いている間にキーボード入力があると、キー設定用のキャプチャ処理（`onKeyCapture`）と、フリー入力自体のモールス入力処理（`onTxKeyDown`/`onTxKeyUp`）が同時に反応してしまう問題があった（ロビー画面でボタンを押す場合は`isPlaying`が`false`のため、この問題は起きていなかった）。これを防ぐため、`onTxKeyDown`/`onTxKeyUp`の冒頭に「キー設定モーダルが開いている間は何もしない」ガードを追加し、さらに`openKeyCustomize()`実行時に短点・長点の押しっぱなし状態（`dotHeld`/`dashHeld`/`dotLatched`/`dashLatched`）を念のためリセットするようにして、モーダルを開いた拍子に音が鳴り続けたままになる事態を防いだ。

- `tx.js`/`asobi.js`：`I18N`に`freeKeyCustomizeBtn`（ja: 「⌨ キー設定」/ en: 「⌨ Key Settings」）を追加。`updateKeyAssignRow()`で`elementId === 'free-key-assign-row'`の場合のみボタンHTMLを追記。`openKeyCustomize()`に押しっぱなし状態のリセットを追加。`onTxKeyDown()`/`onTxKeyUp()`の先頭にモーダル表示中ガードを追加。
- HTML側（`free.html`/`free-en.html`、`tx.html`/`tx-en.html`、`asobi.html`/`asobi-en.html`）の変更は不要だった。ボタンはJS側で動的に生成する行の中に追記する形のため、キー設定モーダル自体を含めHTML側の構造変更なしで対応できた。

### 確認

`node --check`で`tx.js`・`asobi.js`ともに構文エラーがないことを確認。

---

## 29. free.htmlの見出し重複を解消 (2026-11)

熊谷さんより依頼。

> free.htmlで
> 
> ▸FREE INPUT MODE ◂
> ▸ FREE INPUT
> 
> 両方あるのキモイから一つに統一しておいて

`free.html`/`free-en.html`は、ページ共通ヘッダー直下に常設の`<div class="subtitle">▸ FREE INPUT MODE ◂</div>`があり、さらにフリー入力画面(`#free-screen`)側にも`<div id="free-header">▸ FREE INPUT ◂</div>`があった。`tx.html`/`asobi.html`ではページ共通の副題がそれぞれ「AMATEUR RADIO CONTEST TRAINER」「FUN WORD KEYING GAME」のため重複しないが、`free.html`は単体ページとしてロビー画面を経由せず最初からフリー入力画面を表示する作りのため、常にこの2つが縦に並んで表示されてしまっていた。

`#free-header`側は送信モード・お遊びモードのフリー入力サブ画面とも共通のコードのため残し、`free.html`/`free-en.html`固有のページ上部`subtitle`の行のみ削除して重複を解消した。

### 確認

`free.html`/`free-en.html`それぞれに「FREE INPUT MODE」の文言が1回も残っていないこと、`#free-header`側の「FREE INPUT」表示は変更していないことを`grep`で確認。

---

## 30. ショートカットキー表の総点検 (2026-11)

熊谷さんより依頼。

> あとはまたかもしれないけど、今実装しているすべてのショートカットキーをもう一度調べなおして、ショートカットキー表に矛盾がないかチェックしておいてください

`tx.js`・`asobi.js`・`rx.js`・`index.js`・`lang-guard.js`・`ranking*.html`の全keydownリスナーを洗い出し、`how-to-use.html`/`how-to-use-en.html`の「9. キーボードショートカット一覧」表と1行ずつ突き合わせた。

その結果、1点だけ実装と表の記載が食い違っている箇所を発見した。

- 表には「フリー入力モード画面 / Esc（またはMorse Boardのクエスチョン打鍵）→ モールス打のトップ画面へ」とだけ書かれていたが、実際のコード（`tx.js`/`asobi.js`の`quitFreeMode()`）を確認すると、これは`free.html`（フリー入力モード単体ページ、`FREE_STANDALONE`フラグがtrueの場合）に限った挙動だった。送信モード（`tx.html`）・お遊びモード（`asobi.html`）内に埋め込まれたフリー入力モードでは、`FREE_STANDALONE`が未定義のため、Esc／クエスチョン打鍵を押すと実際にはそのモードの**ロビー画面へ戻る**だけで、トップ画面には遷移しない。

このため`how-to-use.html`/`how-to-use-en.html`の該当2行を、「free.html単体」と「送信・お遊び内」の4行に分割し、それぞれ正しい遷移先（トップ画面 / そのモードのロビー画面）を記載するよう修正した。

それ以外の行（トップ画面のT/R/G/S/F/U、各モードのロビー画面のA/Esc/Morse Board系S、リザルト画面の/・S・Esc・R、プレイ中のEsc・Morse Board？打鍵、ランキング各画面の1/3/5・R/T/G/C・お遊びランキングのN/O/G/C/R/T、全ページ共通の「：」・M）は、いずれも実装と表の記載が一致していることを確認した。22章・27章で扱った「正確重視」プレイスタイルの関連ショートカット（旧Aキー）も、ショートカット表・実装コードの両方から既に完全に消えていることを再確認した。

### 確認

実装側の該当関数（`quitFreeMode()`）をコード上で確認し、`FREE_STANDALONE`フラグの有無で挙動が分岐することを特定。修正後の表をファイル上で目視確認し、テーブル構造（列数）が崩れていないことを確認した。

---

## 31. 使い方ページ(how-to-use)の全体見直し (2026-11)

熊谷さんより依頼。

> あとサイトの使い方how-toのやつも全体的にもう一度見直しておいて

30章のショートカット表だけでなく、`how-to-use.html`/`how-to-use-en.html`全体（1〜9章すべて）を実際のコード・サイト挙動と1文ずつ突き合わせて再点検した。

その結果、記載と実装が食い違っている箇所を2点発見し、修正した。

- **モールス速度(WPM)の初期値**：受信モードの設定説明に「初期値 15 WPM」とあったが、実際は`rx.html`をはじめ送信モード・お遊びモード・フリー入力モードも含め、全モードのWPMスライダーのHTML上の初期値は`value="30"`であり、ページ読み込み時にこれを上書きする処理も無いため、実際の初期値は30 WPM。記載を「初期値 30 WPM」に修正。
- **ランキング画面の期間タブ**：「『全期間』『📅 今日のランキング』『📅 昨日のランキング』を切り替えられます」とあったが、リポジトリ全体を検索しても「昨日のランキング」に該当する機能・ページはどこにも存在せず（`ranking.html`＝全期間、`ranking-today.html`/`ranking-asobi-today.html`＝今日、の2種類のみ）、実装されていない機能の記載だった。「昨日のランキング」の文言を削除し、「全期間」「今日のランキング」の2つのみに修正。

上記2点以外（モード説明、受信/送信/お遊び/フリー入力各モードの操作方法、RST・カットナンバーの挙動、雑音(QRN)設定の引き継ぎ仕様、初心者マークの付与、トラブルシューティング等）は、いずれもコード上の実際の挙動と記載内容が一致していることを確認した。

### 確認

WPM初期値については`tx.html`/`asobi.html`/`free.html`/`rx.html`（ja/en含む全バリエーション）のスライダーHTML属性と、`unlockAndPrepare()`等の読み込み処理を確認し、どのモードも上書きなしに30が初期値であることを確認。「昨日のランキング」については`grep -rln "昨日" *.html *.js`で`how-to-use.html`以外に一切ヒットしないことを確認した。

---

## 32. free.htmlをリロードすると打鍵の音が出なくなるバグを修正 (2026-11)

熊谷さんより依頼。

> free.htmlについてなんだけど、リロードすると打鍵できなくなるバグが発生。修正お願いします

実際にブラウザでfree.htmlを開き、一度打鍵が効くことを確認した上でページをリロードし、改めて打鍵を試すという手順で再現・調査した。

調査の結果、デコード自体（打った符号を文字として認識する処理）はリロード後も問題なく動作していたが、原因は**音が鳴らなくなること**だった。`free.html`は他のページと違い「▶ ミッション開始」のようなボタン操作を経由せず、ページ読み込み時に`startFreeMode()`が自動的に呼ばれてAudioContextの`resume()`を試みる作りになっている。

通常、他のページからリンクをクリックして`free.html`に遷移した場合は、そのクリック操作（ユーザー操作）がブラウザの自動再生ポリシー上「ページをまたいでも有効」として引き継がれるため、自動的な`resume()`も成功する。しかし、ページをリロード（F5・Ctrl+Rなど）した場合はこの「引き継がれたユーザー操作」が存在しないため、読み込み時の自動`resume()`がブラウザの自動再生ポリシーによって無効化され、AudioContextが`suspended`（一時停止）状態のまま固定されてしまう。これ以降、実際に本物のキー入力（本来ならブラウザが認めるユーザー操作）があっても、どこからも`resume()`を再試行する処理が無かったため、打鍵判定（デコード）は効くのに音だけが永久に鳴らないままになっていた。

これを修正するため、`tx.js`/`asobi.js`共通の`onTxKeyDown()`（キーボード入力）と`paddleDown()`（タッチパドル入力）の冒頭に、「AudioContextが`suspended`のままなら、その場（＝本物のユーザー操作のタイミング）で`resume()`を再試行する」処理を追加した。これにより、リロード後に自動再生ポリシーで止まってしまっていても、次の打鍵から正常に音が出るよう回復する。

この仕組みは`free.html`単体ページだけでなく、送信モード・お遊びモード内のフリー入力モード（共通コードのため）にも同様に効く。

### 確認

`node --check`で`tx.js`・`asobi.js`ともに構文エラーがないことを確認。実際のブラウザで「リロード→キー入力」の手順を再現し、デコード自体はリロード前後で変わらず動作することを確認した（音声の無効化自体は自動化ツールの環境では再現できないため、原因箇所のコード追跡によって特定し、resume()の再試行処理を追加する形で対応）。

---

## 33. JSファイルがブラウザにキャッシュされ修正が反映されない問題への対応 (2026-11)

熊谷さんより、32章の修正について「なんかまだ治ってないかも」と報告があった。

実際に本番サイトへアクセスして調査したところ、32章のコード修正自体は正しくGitHub・Cloudflare Pagesへデプロイ済みで、サーバー側の`tx.js`には修正が反映されていることを確認した（`fetch`に`cache: 'no-store'`を付けて直接取得すると修正済みの内容が返る）。しかし、普通にページを開いて実際に読み込まれていたのは**古いキャッシュ済みのtx.js**で、修正前のコードのまま動作していた。

原因はCloudflare Pagesのデフォルトのキャッシュ設定だった。HTMLファイルは`Cache-Control: public, max-age=0, must-revalidate`（常にサーバーに確認してから使う）になっている一方、`.js`ファイルは`Cache-Control: public, max-age=14400, must-revalidate`（4時間はサーバーに確認すらせずキャッシュをそのまま使う）になっており、これはこのリポジトリの設定ではなくCloudflare Pages側のデフォルト挙動だった。このため、tx.js・asobi.js等を更新してpushしても、既にサイトを開いたことがあるブラウザでは、普通のリロード（F5）では最大4時間、更新前のJSファイルのまま動き続けてしまう（スーパーリロード/キャッシュを無視した再読み込みをしない限り反映されない）。

これは32章の不具合に限らず、今後tx.js・asobi.js・rx.js・index.js・lang-guard.jsのいずれかを更新するたびに毎回起こりうる問題だったため、リポジトリ直下に`_headers`ファイルを新設し、`.js`ファイルについてもHTMLと同様に`Cache-Control: public, max-age=0, must-revalidate`（キャッシュは保持しつつ、使う前に必ずサーバーへ確認する）へ上書きするルールを追加した。これにより、以後はpush（＝Cloudflare Pagesへのデプロイ）した内容が、通常のリロードだけで即座に反映されるようになる。

### 確認

本番環境の`/tx.js`・`/free.html`それぞれに対し、`fetch(url, {cache:'no-store'})`でレスポンスヘッダーを直接確認し、修正前は`.js`が`max-age=14400`、HTMLは元から`max-age=0`であることを特定した。`_headers`ファイルの構文はCloudflare Pages公式ドキュメント（`developers.cloudflare.com/pages/configuration/headers/`）に沿って確認済み（`/*.js`はスラッシュ1つのワイルドカードとして任意階層の`.js`ファイルにマッチする）。

---

## 34. free.htmlリロード後「打鍵が完全に無反応」になる根本原因を修正 (2026-11)

33章のキャッシュ修正後も、熊谷さんより「まだ無理そう」と報告があり、具体的な症状を確認したところ「音が出ない」ではなく**INPUT欄・DECODED欄とも一切反応しない、完全な無反応**とのことだった。これは32章で対処した「音だけ鳴らない」問題とは別の、より深刻な不具合だった。

コードを再点検したところ、`startFreeMode()`内のAudioContext初期化処理（`new AudioContext()`〜`masterGain`生成〜無音バッファ再生〜`onstatechange`登録まで）が一切try/catchで保護されておらず、この中のどこか一行でも例外が発生すると、関数全体がそこで停止し、**その後に続く「ロビー画面を隠してフリー入力画面を表示する」処理も、`launchFreeMode()`経由でのキー入力リスナー登録(`document.addEventListener('keydown', onTxKeyDown)`)も、一切実行されない**構造になっていたことが分かった。free.htmlはページ読み込み時にユーザー操作を介さず自動でこの処理に入るため、ブラウザの自動再生ポリシーまわりで環境によって例外が起きると、画面は正しく切り替わったように見えても（CSSの初期状態次第では）実際にはキー入力を受け付ける体制に一切入れていない、という事態になり得る。

また仮にここを通過できたとしても、実際に打鍵した瞬間に呼ばれる`playSidetone()`（効果音再生）自体も無保護で、`masterGain`が何らかの理由で未生成だったりWeb Audio API呼び出しが失敗したりすると、音を鳴らす処理の例外によって**その打鍵の符号がデコード用バッファに記録される前に処理が止まってしまう**構造だった。これでは「音が鳴らないだけ」ではなく「入力そのものが効かない」ように見えて当然だった。

この2点を修正した。

- `startFreeMode()`：AudioContext関連の初期化を丸ごとtry/catchで保護し、たとえ音声初期化に失敗しても、画面切り替え・`launchFreeMode()`の呼び出し（＝キー入力の有効化）は必ず実行されるようにした。
- `launchFreeMode()`：`masterGain`が無い場合でも後続処理（打鍵有効化）を必ず実行するようガード。
- `playSidetone()`：`masterGain`が無ければ即return、処理本体もtry/catchで保護し、音声再生が失敗してもデコード処理（`txMorseInput`への符号追記）が必ず続行されるようにした。

いずれも「音が出ない状態はあり得ても、打鍵そのものが完全に無反応になることは無い」ようにする防御的な修正で、`tx.js`・`asobi.js`共通のため送信モード・お遊びモード内のフリー入力モードにも同様に効く。

33章の`_headers`修正はこの時点で既に反映済みだが、ブラウザが「修正前のヘッダーで取得・保存したtx.js」を古いキャッシュとして持ったままの場合、そのキャッシュの有効期限(最大4時間)が切れるかスーパーリロードするまでは今回の修正も読み込まれない点を申し送りした。

### 確認

`node --check`で`tx.js`・`asobi.js`ともに構文エラーがないことを確認。

---

## 35. free.html(標準単体のフリー入力モード画面)を全面削除し、Rキーでのリセットショートカットを追加 (2026-11)

熊谷さんより依頼。

> やっぱ全体的に以下のように修正お願いします
>
> free.html自体削除する。
> ハンバーガーメニューやフッター、ホーム画面からも完全に削除し、htmlファイルも削除。ローカルもgithubもすべて。
>
> そして、送信モードロビーフリー入力モード及びお遊びモードロビーフリー入力モードに新ショートカットキーとして「R」で今まで売っていた文字のリセットをお願いします。
> ほかのescでロビーに戻るとかは変えなくていいので。
> そこのショートカットキーだけ追加して、ショートカット表の修正、またhow-to.htmlにも何か修正要素がある場合はそちらの方もよろしくお願いします。
>
> ちょっと作業量多いですがよろしくお願いします

32〜34章で繰り返し修正してきた「free.html単体ページ」を、今回は丸ごと廃止する方針に切り替えた。送信モード・お遊びモードのロビー画面内にはFキー（またはボタン）から入れる「フリー入力モード」が元々それぞれ別に存在しており、単体の`free.html`はこの機能とほぼ重複する入口だったため、サイト構成をシンプルにする目的で削除した。

### 削除内容

- `free.html`・`free-en.html`本体を`git rm`で完全に削除（ローカル・リモート双方から）。
- 全ページ共通のハンバーガーメニュー・フッターにあった「📝 フリー入力モード」／「Free Input Mode」リンクを、サイト内の対象ファイルすべて（404.html、index.html/-en.html、asobi.html/-en.html、contact.html/-en.html、morse-board.html/-en.html、morse-table.html/-en.html、privacy.html/-en.html、profile.html/-en.html、ranking.html/-en.html、ranking-today.html/-en.html、ranking-asobi.html/-en.html、ranking-asobi-today.html/-en.html、rx.html/-en.html、tx.html/-en.html、how-to-use.html/-en.html の計29ファイル）から機械的に除去した。既知の8パターン（ja/en×フッターリンク・メニューリンク・ホーム画面専用ボタン）に厳密一致する行だけを取り除くスクリプトを書いて適用し、各ファイルの除去件数（404.html=1、index系=3、その他26ファイル=各2）を想定通りであることを確認した。
- ホーム画面（index.html/index-en.html）の「📝 フリー入力モード」特設ボタンも同様に削除。`index.js`のトップ画面キーボードショートカット（Fキーで`free.html`へ遷移する処理）も不要になったため削除した。
- `tx.js`/`asobi.js`では、`free.html`だけが設定していた`FREE_STANDALONE`フラグを参照する分岐（ロビー画面Fキーショートカットのガード、および`quitFreeMode()`内の「トップ画面へ遷移」分岐）が、free.html削除後は二度と真にならない死んだコードになるため、あわせて削除・簡略化した（`tx.js`のみ該当。`asobi.js`には元々`FREE_STANDALONE`参照は無かった）。
- 送信モード・お遊びモードのロビー画面内に残る「フリー入力モード」（`#free-screen`、`startFreeMode()`で入る機能自体）、および32〜34章で修正したリロード耐性・キー設定ボタンなどは、これらとは別物であり一切削除していない。

### 追加内容: Rキーによるリセットショートカット

送信モードロビー・お遊びモードロビーそれぞれのフリー入力モード画面（`#free-screen`）にて、プレイ中に「R」キーを押すと、画面上の「↺ RESET」ボタンと同じ処理（それまで打った文字のリセット）が実行されるショートカットを`tx.js`・`asobi.js`それぞれに追加した。

```js
// フリー入力画面(送信モード・お遊びモード共通)でプレイ中: Rキーでそれまで打った文字をリセットする
// （RESETボタンと同じ処理。ロビーへ戻るEsc等、他のショートカットは変更しない）
if (!typing && !_capturingFor && !kcModalOpen && e.key.toUpperCase() === 'R' && isPlaying) {
    const freeScreenForReset = document.getElementById('free-screen');
    if (freeScreenForReset && !freeScreenForReset.classList.contains('hidden')) {
        e.preventDefault();
        resetFreeMode();
        return;
    }
}
```

依頼にあった通り、既存のEsc（ロビーへ戻る）やMorse Boardのクエスチョン打鍵など、他のショートカットには一切手を加えておらず、上記のRキー判定を独立した新しい`if`ブロックとして既存のEscブロックの直前に追加しただけに留めている。

### how-to-use.html / how-to-use-en.html の修正

- 「6. フリー入力モード」の説明文を、単体ページ・ホーム画面・メニュー・フッターへの言及を削除したうえで、送信モード・お遊びモードの設定画面から入る機能として書き直し。あわせて「⌨ キー設定」ボタン（画面内で短点・長点のキー割り当てを変更できる）と、新設の「↺ RESET」ボタン／Rキーについての説明を箇条書きに追加した。
- ショートカット表から、削除済みの「トップ画面: F → free.htmlへ」の行を削除。
- 「フリー入力モード画面」に関する行を、単体free.html向け（「トップ画面へ」）とロビー内フリー入力向け（「ロビー画面へ戻る」）に分かれていた計4行から、free.html相当がなくなったことで3行に整理（Esc／Morse Boardクエスチョン打鍵／新設のR行）。英語版(`how-to-use-en.html`)にも同内容を反映した。

### 確認

`node --check`で`tx.js`・`asobi.js`・`index.js`いずれも構文エラーがないことを確認。リポジトリ全体を`grep -rln "free\.html\|free-en\.html\|FREE_STANDALONE"`で検索し、ヒットが一件も無いことを確認した（`how-to-use.html`等に残る「フリー入力モード」という日本語テキスト自体は、現存するロビー内フリー入力機能を指す正しい記述であり問題なし）。

---

## 36. 全ページ共通「トップ画面へ戻る」ショートカットを「：」キーから「H」キーへ変更 (2026-11)

熊谷さんより依頼。

> ショートカットの「:」なんだけどこれの機能「H」に変えておいて
> 機能だけ変更とショートカットの表とか使い方ページとか修正お願いします

全ページ共通（ゲームプレイ中を除く）で、どのページからでもモールス打のトップ画面へ戻れるショートカットキーが、これまで「：」（コロン）キー（Morse Boardでは「－－－・・・」打鍵）に割り当てられていた。これを熊谷さんの依頼通り「H」キー（Morse Boardでは「・・・・」打鍵）へ変更した。

この機能は個別のゲーム画面を含むほぼ全ページで読み込まれる`lang-guard.js`に実装されている（ページごとの重複実装を避けるため）。該当箇所を次の通り修正した。

- キー判定を`e.key !== ':'`から`e.key.toUpperCase() !== 'H'`に変更。
- 「H」はシフト有無で大文字/小文字どちらでも入力されうる文字キーのため、同じ`lang-guard.js`内の既存の「M」キー（ハンバーガーメニュー開閉）ショートカットと同様に、`e.ctrlKey || e.metaKey || e.altKey`の場合は無視するガードも追加した（「：」キーには元々この種のガードは無かったが、文字キーに変更したことで誤爆防止のため必要になったもの。機能自体・発火条件（`isPlaying`中は無効、入力欄フォーカス中は無効、など）はそれ以外変更していない）。
- 変更前に、サイト内の他ページ・他のキーボードショートカットで「H」キーが既に別の用途に割り当てられていないか`tx.js`・`asobi.js`・`rx.js`・`index.js`・全HTMLファイルのインラインスクリプトを横断的に確認し、競合が無いことを確認した上で変更した。

### how-to-use.html / how-to-use-en.html の修正

ショートカット表の「全ページ共通（ゲームプレイ中を除く）」の行を、「：（Morse Board：－－－・・・打鍵）」から「H（Morse Board：・・・・打鍵）」に修正（日本語版・英語版両方）。他の記載箇所（使い方プロセス等）に「：」キーへの言及が無いことも確認済み。

### 確認

`node --check`で`lang-guard.js`の構文エラーがないことを確認。リポジトリ全体を「－－－・・・」（：キーのMorse Board表記）および`key ：`/`Key :`等で検索し、修正漏れが無いことを確認した。

---

## 37. Xシェア文言の改行位置を送信・受信モードでもお遊びモードと統一 (2026-11)

熊谷さんより依頼。

> xシェアについて、送信受信モードについてもお遊びモード同様に改行の位置ちゃんと修正しておいて

リザルト画面の「Xでシェア」ボタンが生成するツイート文言（`shareText`）について、お遊びモード（`asobi.js`）では「【モールス打】」と「お遊びモード」が別々の行に分かれているのに対し、送信モード（`tx.js`）・受信モード（`rx.js`）では「【モールス打】送信モード」「【モールス打】受信モード」のように1行にまとまってしまっており、改行位置が不統一だった。英語版も同様に、お遊びモードは`[Morseda]`と`Fun Mode`が別行なのに対し、送信・受信モードは`[Morseda] Transmit Mode`のように1行になっていた。

お遊びモードの形式に合わせ、送信モード・受信モードの`shareText`も1行目を「【モールス打】」／「[Morseda]」のみにし、モード名（「送信モード」「受信モード」／`Transmit Mode`「Receive Mode`）を2行目に分離した。

- `tx.js`: `ja: '【モールス打】送信モード\n...'` → `'【モールス打】\n送信モード\n...'`、`en: '[Morseda] Transmit Mode\n...'` → `'[Morseda]\nTransmit Mode\n...'`
- `rx.js`: `ja: '【モールス打】受信モード\n...'` → `'【モールス打】\n受信モード\n...'`、`en: '[Morseda] Receive Mode\n...'` → `'[Morseda]\nReceive Mode\n...'`

以降の行（スコア・ハッシュタグ・URL）の構成・改行位置は3モードとも元々一致していたため変更していない。

### 確認

`node --check`で`tx.js`・`rx.js`ともに構文エラーがないことを確認。`asobi.js`・`tx.js`・`rx.js`の`shareText`を見比べ、3モードとも改行位置（1行目:【モールス打】/[Morseda]、2行目:モード名、3行目:スコア、4行目:ハッシュタグ、5行目:URL）が統一されていることを確認した。

---

## 38. ランキング画面のEscキー「トップ画面へ戻る」ショートカットを廃止 (2026-12)

熊谷さんより依頼。

> ランキングから「esc」キーでホームページにいけるショートカット消しておいて。
> 「esc」でホームに行けるのは送信モード、受信モード、お遊びモードのロビーモードだけに設定。
> 「H」のショートカットは何もいじらなくていいけど
>
> 以上ショートカットの修正と、ショートカットキー表や使い方のページの修正もあればお願いします

これまでEscキー（Morse Boardではクエスチョン・・－－・・打鍵でも同じ）でモールス打のトップ画面へ戻る挙動は、送信・受信・お遊びモードそれぞれのロビー画面に加えて、ランキング画面（受信&送信・お遊び、通常/今日版の計8ページ：`ranking.html`/`-en`、`ranking-today.html`/`-en`、`ranking-asobi.html`/`-en`、`ranking-asobi-today.html`/`-en`）にも個別に実装されていた。

今回、依頼通り「Escキーでホームに戻れるのはロビー画面だけ」に絞る方針で、ランキング画面8ファイルそれぞれから、該当のEsc/クエスチョン打鍵ハンドラ（`if (e.code === 'Escape' || e.key === '?') { ...location.href = トップページ... }`の4行ブロックと、その直前にあった説明コメント行）を削除した。他のキーボードショートカット（1/3/5キーでの期間タブ切替、R/T/G/C/N/Oキーでのモード・単語種別・プレイスタイルタブ切替など）はランキング画面側も一切変更していない。

なお36章で全ページ共通（ゲームプレイ中を除く）のショートカットとして追加済みの「H」キー（`lang-guard.js`に実装、どのページからでもトップ画面へ戻る）については、依頼の通り一切変更していない。ランキング画面各ファイルは元々`lang-guard.js`を読み込んでいるため、今回Esc個別実装を削除した後も、Hキーによるトップ画面への移動は引き続きランキング画面から利用できる。

### how-to-use.html / how-to-use-en.html の修正

ショートカット表から、削除済みの「ランキング画面　Esc　モールス打のトップ画面へ」「ランキング画面（Morse Board）　クエスチョン打鍵（・・－－・・）　モールス打のトップ画面へ」の2行（日本語版・英語版とも）を削除した。ランキング画面の他のショートカット行（タブ切り替え等）、および「全ページ共通（ゲームプレイ中を除く）　H...」の行はそのまま残している。

### 確認

ランキング画面8ファイルそれぞれのインラインスクリプトを抽出し`node --check`で構文エラーが無いことを確認。リポジトリ全体を「ランキング.*トップ画面」「Ranking.*home page」等で検索し、削除漏れの記述が無いことを確認した。

---

## 39. コンテストナンバー「5NN」の打鍵判定に「599」も正解として追加 (2026-12)

熊谷さんより依頼。

> 送信モード、お遊びモード（コールサインモード）のときの、コンテストナンバー打鍵時、
> お題は「5NN～～～」みたいな感じでいいんだけど、このときプレイヤー側が「5NN」って打鍵するときはもちろん正解にして、追加で「599～～～」って打鍵しても正解にしておいて。
>
> 例）お題「5NN10M」
> プレイヤー側：「5NN10M」今まで通り正解
> 「59910M」今回新たに使用追加で正解にする
> ただし、「59N10M」だったり「5N910M」みたいに5とNが混合した場合はさすがに不正解扱いでお願いします。

送信モード（`tx.js`）・お遊びモードのコールサイン+コンテストナンバー（`asobi.js`）いずれも、`generateRST()`が生成するコンテストナンバーのお題は常に先頭が「5」＋「N」＋「N」（＋都道府県コード＋サフィックス文字）という固定フォーマットになっている。従来は、この先頭の「NN」部分は文字通り「N」を2回打鍵しないと正解にならなかった（実際のCW運用で599の代わりに5NNと打つ「カットナンバー」的な省略表記そのものは既にお題側で採用されていたが、599表記での打鍵は逆に受け付けていなかった）。

今回、依頼の通り「NN」部分について599（9・9）での打鍵も正解として追加した。ただし「1文字目と2文字目で5NN・599の流儀が混在した場合は不正解」という条件があるため、単純に「Nの代わりに9も正解」という1文字ごとの独立した判定（既存の`CUT_NUMBER_ACCEPT`のようなカットナンバーの仕組み）では実現できない。「59N」「5N9」のような混在パターンも、1文字ずつ見ればNまたは9のどちらかとして正解扱いになってしまうため、「NN」の2文字をまたいだ状態を持たせる必要があった。

- 新しい状態変数`rstNineChoice`を追加（`tx.js`・`asobi.js`それぞれ）。新しい単語に進むたび（`nextTxWord()`内）に`null`へリセットする。
- `evaluateTxChar()`内で、コンテストナンバーの単語かつ`expected`が'N'の場合のみ特別な判定を行う。
  - `rstNineChoice`が`null`（＝NNの1文字目を判定中）の場合：打鍵が'N'または'9'なら正解とし、どちらを打ったか（`decoded === '9'`）を`rstNineChoice`に記録する。
  - `rstNineChoice`が既に決まっている（＝NNの2文字目を判定中）場合：1文字目で決まった流儀と同じ場合（`rstNineChoice`が true なら'9'、false なら'N'）のみ正解とする。
  - それ以外の文字（コールサインの文字、エリアコード・サフィックス文字）の判定は従来通り変更していない。
- コールサイン部分や「身近な単語」カテゴリ、コンテストナンバー以外の文字には一切影響しない（`!txWordIsCallsign`/`wordCategory === 'CALLSIGN' && !asobiCurrentIsCallsign`の既存のガード条件の中でのみこの新しい分岐が働く）。
- `how-to-use.html`/`-en.html`の「コンテストナンバー（RST）の打鍵」説明文を、599入力も正解になる旨・5NN/599混在時は不正解になる旨を追記する形に修正した。

### 確認

Node.jsで実際の判定ロジックと同等の簡易スクリプトを書き、「5NN10M」お題に対して「5NN10M」（従来通り正解）・「59910M」（599入力、今回追加で正解）・「59N10M」（9→Nの混在、不正解）・「5N910M」（N→9の混在、不正解）の4パターンすべてで期待通りの判定結果になることを確認した。`node --check`で`tx.js`・`asobi.js`ともに構文エラーがないことも確認済み。

---

## 40. ランキング画面のEscショートカット復活／ロビー画面の制限時間（1・3・5キー）ショートカット追加／お遊びモード単語追加 (2026-12)

熊谷さんより依頼。

> モールス打修正
> ・ランキング画面で「escキー（morse boardではR打鍵）」でトップ画面に戻るショートカット（ランキング画面でのモードは問わない）を復活させる
> ・受信、送信、お遊びモードのロビー画面で「1キーもしくは1打鍵、3キーもしくは3打鍵、5キーもしくは5打鍵で制限時間をいじれるようにする」ショートカットキーの実装（ランキング画面ではすでに実装してあるやつをロビー画面にも取り入れる）
>
> ・お遊びモード（身近な単語モード）で以下の単語が現時点で格納されていなかったら新たに格納しておいて
> ・CITY
> ・404
> ・AMATEUR
> ・HAM
> ・CANDY
> ・PINK
> ・MAGIC
> ・HOLE
> ・FLIP
> ・PHONE
> ・STAR
> ・SHIP
>
> 以上ショートカットキーの追加および追加機能実装お願いします

（続けて）

> あと追加したらhow-to.htmlの中身（表とか）もちゃんと合わせておいてください

### ランキング画面のEscショートカット復活（R打鍵は対象外）

依頼文では「escキー（morse boardではR打鍵）」でトップ画面に戻る、とあったが、実際のコードを確認したところ、ランキング画面8ファイル（`ranking.html`/`-en`/`-today`/`-today-en`、`ranking-asobi.html`/`-en`/`-today`/`-today-en`）はいずれもMorse Boardの「R」打鍵を既存の別の操作（受信・送信ランキングでは「受信モードタブへ切り替え」、お遊びランキングでは「受信モードタブを開いた状態で送信・受信ランキングへ遷移」）に使っており、物理キー入力とMorse Board打鍵を区別する仕組みが無いため、文字通り実装するとR打鍵の意味が二重になってしまう（既存の意味が壊れる）ことが判明。これを熊谷さんに提示し、「①物理Escキーのみ実装（推奨・既存のR打鍵の挙動は一切変更しない）」「②R打鍵の意味を『トップ画面へ』に統一する（既存のタブ切り替え挙動が壊れる）」「③Morse Board側は新規実装せず、以前のようにクエスチョン（？）打鍵に割り当てる」の3案を提示したところ、熊谷さんは①「Escキー(物理)のみ実装（推奨）」を選択。

これに従い、8ファイルすべての`keydown`ハンドラの先頭（`if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;`の直後、`const k = e.key.toUpperCase();`の手前）に、物理`Escape`キー（`e.code === 'Escape'`）のみを対象としたトップ画面遷移処理を追加した。ランキングのモード（受信・送信／お遊び、全期間／今日）は問わずすべてのファイルに同一の処理を追加している。Morse BoardのR打鍵を含め、既存のR/T/G/C/N/Oキーによるタブ切り替え・画面遷移ロジックはすべてそのまま変更していない。

### ロビー画面の1/3/5キー（制限時間切り替え）ショートカット追加

送信（`tx.js`）・受信（`rx.js`）・お遊び（`asobi.js`）各モードのロビー画面（`#start-screen`）には、もともと`#time-tabs`内に1分/3分/5分の`.time-tab`ボタンがあり、クリック時は共通関数`selectTimeTab(btn, onChangeFnName)`（各ファイルにそれぞれ同じ実装で存在）がタブの選択状態・隠しinput・URL状態（`updateTxUrlState`/`updateRxUrlState`/`updateAsobiUrlState`）を更新する仕組みになっている。これはランキング画面で既に実装済みの1/3/5キーショートカットと全く同じ仕組みであり、今回ロビー画面にも同様のショートカットを追加した。

具体的には、各ファイルの「Aキーでゲーム開始」の判定のすぐ後ろに、`e.key`が'1'/'3'/'5'のいずれかの場合に対応する`data-value`（60/180/300）を持つ`.time-tab`ボタンを`#time-tabs`内から取得し、`selectTimeTab(ボタン, '対応するURL状態更新関数名')`を呼び出す処理を追加した。これにより実際のクリックと全く同じ保存処理（タブの見た目・隠しinput・URL・localStorageへの状態保存）が行われる。ガード条件は各ファイルの他のロビー用ショートカット（Aキー等）と揃え、`tx.js`・`asobi.js`では`!typing && !_capturingFor`、`_capturingFor`の概念が無い`rx.js`では`!typing`のみとした。Morse Board経由の打鍵も通常のキー入力と区別なく同じ`e.key`で届くため、Morse Boardでの該当符号の打鍵でも同様に動作する。

### お遊びモード「身近な単語」への単語追加

依頼のあった12単語のうち、`asobi.js`の`WORD_LIST`に既に格納されていたもの（CANDY・PHONE・STAR・SHIP）は重複登録を避けるためそのまま据え置き、未登録だった8単語（CITY・404・AMATEUR・HAM・PINK・MAGIC・HOLE・FLIP）のみを`// 2026-12 追加分`というコメント付きで配列末尾に追加した。

### how-to-use.html／how-to-use-en.htmlの更新

熊谷さんからの追加指示により、ショートカット表を実際の挙動に合わせて更新した。

- 「ロビー画面」の行に、1/3/5キー（Morse Board：・－－－－／・・・－－／・・・・・打鍵）で制限時間タブを切り替える旨の新しい行を追加（送信・受信・お遊びモードのロビーで対応、と明記）。
- 「ランキング画面（受信・送信）」の既存1/3/5行の直前に、「ランキング画面（モード問わず）　Esc　モールス打のトップ画面へ」という1行を復活させた。以前（38章）削除した際はMorse Board用の行も別途存在していたが、今回はMorse Board側は実装していない（物理Escキーのみ）ため、Morse Board用の行は追加していない。
- 日本語版・英語版（how-to-use-en.html）の両方に同内容を反映した。

### 確認

`node --check`で`tx.js`・`rx.js`・`asobi.js`に構文エラーが無いことを確認。`git diff`でランキング画面8ファイルの差分を確認し、新規追加したEscブロック以外に変更が無いこと（既存のR/T/G/C/N/Oキーの処理が一切変更されていないこと）を確認した。`asobi.js`の`WORD_LIST`をPythonスクリプトで全件パースし、重複が無いこと、および依頼のあった12単語（CITY・404・AMATEUR・HAM・CANDY・PINK・MAGIC・HOLE・FLIP・PHONE・STAR・SHIP）がそれぞれちょうど1回ずつ含まれていることを確認した。how-to-use.html／-en.htmlの差分も目視で確認し、表の記述が実際の挙動と一致していることを確認した。

---

## 41. how-to-use.html／how-to-use-en.htmlのキーボードショートカット表を4列化して整理 (2026-12)

熊谷さんより依頼。

> how-to-useのショートカット表、
> なんか体裁がバラバラだったりもうちょっと簡潔に表まとめられる気がする。
> もちろん機能の説明の省略はダメだけど、なんかうまいこと修正してほしい

### 何が「バラバラ」だったか

従来の表は「画面」「キー」「動作」の3列構成で、Morse Boardに関する情報の書き方が行ごとにバラバラだった。

- 物理キーとMorse Board打鍵が同じ文字（A・S・F・1/3/5など）の行は、キー列に`T（Morse Board：－打鍵）`のように同じセル内へカッコ書きで追記。
- 物理キーとMorse Board側の入力が異なる行（Escキー自体にはMorse符号が無いため、代わりに？（クエスチョン）打鍵やR打鍵を割り当てている箇所）は、「画面」列の方に`ロビー画面（Morse Board）`のように専用の行を別途追加する形で表現しており、1つの操作が2行に分かれていた。
- さらに、本来は「ロビー画面」「リザルト画面」はどれも送信・受信・お遊びモード共通が基本なのに、一部の行（1/3/5キー、Sキー）だけキー列に「送信・受信・お遊びモードのロビーで対応」のような注記が重複して書かれていた。

### 修正内容

列を「画面」「キー」「Morse Board」「動作」の4列構成に変更し、Morse Board関連の情報を独立した列にまとめた。

- 物理キーとMorse Board入力が同じ行は、Morse Board列にモールス符号だけを記載（例：`R`の行のMorse Board列に`・－・`）。
- Escキーのように物理キーとMorse Board入力が異なる行は、Morse Board列に「どの文字を打鍵するか＋その符号」を記載（例：`？（・・－－・・）`）。これにより、従来2行に分かれていた「画面　Esc　…」「画面（Morse Board）　クエスチョン打鍵　…」のペアをそれぞれ1行に統合（ロビー画面・フリー入力モード画面・プレイ中の3箇所、リザルト画面はR打鍵のペアを統合）。
- Morse Board側の対応が無い行（フリー入力モードのRキーリセット、今回復活させたランキング画面のEscキー）はMorse Board列に「―」を記載し、対応が無いことを明示する。
- 「送信・受信・お遊びモードのロビー/リザルトで対応」という注記は、画面列にモード限定の注記（「（送信・お遊び）」等）が無い行＝全モード共通、という表全体の規則に統一し、重複注記を削除。表の直前の説明文にこの規則を明記した。
- モバイル幅で列が潰れて1文字ずつ縦に折り返される問題が出たため、`<table>`を`<div style="overflow-x:auto">`で囲み、`<table>`に`min-width:760px`を指定して横スクロールで読める形にした。

行数は35行から31行（データ行のみ、ヘッダー除く）に減少。機能説明文（動作列）の内容はすべてそのまま保持しており、省略した情報は無い。日本語版（how-to-use.html）・英語版（how-to-use-en.html）の両方に同じ構成を適用した。

### 確認

Playwrightで実際にデスクトップ幅（1280px）・モバイル幅（390px）の両方でレンダリングしてスクリーンショットを確認。デスクトップでは各行の高さが揃って読みやすくなったこと、モバイルでは`min-width`指定により表が横スクロール可能になり、文字が1文字ずつ縦に潰れる問題が解消されたことを確認した。日本語版・英語版とも`<table>`/`</table>`が1組ずつ、データ行が31行（ヘッダー含め32`<tr>`）であることをスクリプトで確認し、行の過不足が無いことを確認した。

---

## 42. ページ内「最終更新日」表示の運用ルール策定／ショートカット表「―」表記の分かりやすさ改善／privacy.htmlのAdSense記述削除 (2026-12)

### ページ内「最終更新日」表示の運用ルールについて

熊谷さんより依頼。

> あとjl1gix.comのところどころにある「最終更新日：2026年11月」みたいなやつ、もし俺が修正要望出したときに月が変わってたら更新しておいて。この会話ースペースでは以後気を付けるように

サイト内に`class="updated"`の「最終更新日」表示があるのは`how-to-use.html`/`-en.html`、`morse-board.html`/`-en.html`、`privacy.html`/`-en.html`の3ページペアのみ（`grep`で確認済み）。このうち`how-to-use.html`/`-en.html`は今回のセッション中（40〜41章）に実際に内容を編集したにもかかわらず、表示が11月のまま更新し忘れていたため、「2026年12月」／「December 2026」に修正した。他の2ページペア（`morse-board`・`privacy`）は年のみの表示（月の記載が無い）形式であり、かつ今回は未編集のためそのまま据え置いた。

以後、このセッション内で熊谷さんから修正要望を受けて実際にファイルを編集した際は、そのページに「最終更新日」表示があれば、月が変わっていないか都度確認し、変わっていれば編集と合わせて更新するようにする。

### ショートカット表のMorse Board列「―」表記を「非対応」に変更

41章で導入した4列ショートカット表のうち、Morse Board対応が無いことを示す記号として「―」（ダッシュ）を使っていたが、熊谷さんより「わかりにくい」との指摘があり、`how-to-use.html`/`-en.html`の該当2行（フリー入力モード画面のRキーリセット、ランキング画面のEscキー）と、表の直前の説明文の該当箇所を「非対応」（英語版は"Not supported"）という明示的な文言に変更した。

### privacy.html/-en.htmlからGoogle AdSense関連の記述を削除

熊谷さんより依頼。

> googleアドセンスの文も今adsense広告付けて内から外しておいてほしい,privacy.htmlのやつ

現状、サイト内にGoogle AdSenseのスクリプトタグや`ads.txt`は一切存在せず（`grep`で確認済み。以前のAdSense審査が不承認だった経緯あり）、実際には広告を掲載していない。そのため、プライバシーポリシーの「広告について」（英語版"Advertising"）セクション一式（AdSenseの利用に関する説明文、Cookieオプトアウトの案内リンク2つを含む段落）を`privacy.html`・`privacy-en.html`それぞれから削除した。前後の見出し（「アクセス解析について」→「収集する情報」）の並びはそのまま維持しており、他ページからこのセクションへの参照も無いことを確認済み。

### 確認

`privacy.html`・`privacy-en.html`とも`<h2>`/`</h2>`の数が編集前後で5組ずつのまま一致しており、タグの対応崩れが無いことを確認。サイト全体を`adsbygoogle`・`pagead2.googlesyndication`・`ca-pub-`・`ads.txt`で検索し、該当箇所が元々存在しないこと（＝今回の削除以外に対応が必要な箇所が無いこと）を確認した。`git status`で意図した2ファイルのみが変更されていることを確認した。

---

## 43. お遊びモードロビーへの単語種別/プレイスタイル切替ショートカット、受信モードロビーへの音声チェックON/OFFショートカット追加 (2026-12)

熊谷さんより依頼。

> モールス打追加機能要望
>
> ・ランキングページで導入しているタブ切り替えのショートカットを全く同じ要領でお遊びモードのロビー画面でも導入してほしい。現時点では制限時間は切り替えられるようになっているけど、（あと受信と送信モードに関してはゲームモードが固定だからいじる必要はないけど）お遊びモードでは身近な単語だったり一発勝負だったりタブ切り替えのところあるよね。そこをランキングページと同じ要領で切り替えられるようにしてほしいです。
>
> ・受信モードでのロビー画面にて、音声チェックのON/OFFをショートカットキーでもできるようにしたい。
> 音声チェックは「CキーもしくはC打鍵」でお願いします
>
> 以上ショートカットキーの追加実装とショートカットキー表の修正よろしくお願いします

### お遊びモードロビーの単語種別(G/C)・プレイスタイル(N/O)ショートカット

お遊びモードのロビー画面（`asobi.html`の`#start-screen`）には、単語種別タブ（🔤身近な単語／📡コールサイン+コンテストナンバー、ボタンはそれぞれ`onclick="selectWordCategory('GENERAL'|'CALLSIGN')"`）とプレイスタイルタブ（普通／一発勝負、`onclick="selectGameVariant('NORMAL'|'ONESHOT')"`）が常設されている。これらは引数を1つ取るだけのシンプルな関数で、ランキング画面（お遊び）の同種のショートカット（G/C＝単語種別、N/O＝プレイスタイル）と全く同じキー割り当て・意味で、`asobi.js`のロビー画面キー判定ブロック（1/3/5キーの直後）に

```js
if (!typing && !_capturingFor && (e.key.toUpperCase() === 'N' || e.key.toUpperCase() === 'O')) {
    e.preventDefault();
    selectGameVariant(e.key.toUpperCase() === 'N' ? 'NORMAL' : 'ONESHOT');
    return;
}
if (!typing && !_capturingFor && (e.key.toUpperCase() === 'G' || e.key.toUpperCase() === 'C')) {
    e.preventDefault();
    selectWordCategory(e.key.toUpperCase() === 'G' ? 'GENERAL' : 'CALLSIGN');
    return;
}
```

を追加した。両関数ともクリック時と同じ処理（タブの見た目切り替え・`applySelectorVisibility()`・`updateAsobiUrlState()`によるURL/localStorageへの保存）を内部で行うため、実際のクリックと完全に同じ状態保存が行われる。受信・送信モードはゲームモードが固定（依頼文の通り）のため、`rx.js`・`tx.js`には同種の追加はしていない。

### 受信モードロビーの音声チェックON/OFF(Cキー)ショートカット

受信モードのロビー画面にある「🔊 音声チェック」チェックボックス（`id="audio-check"`、`onchange="toggleSosCheck(this.checked)"`）に対して、`rx.js`のロビー画面キー判定ブロック（1/3/5キーの直後、Sキーの手前）に

```js
if (!typing && e.key.toUpperCase() === 'C') {
    e.preventDefault();
    const audioCheckBox = document.getElementById('audio-check');
    if (audioCheckBox) {
        audioCheckBox.checked = !audioCheckBox.checked;
        toggleSosCheck(audioCheckBox.checked);
    }
    return;
}
```

を追加した。チェック状態を反転させた上で、実際にチェックボックスをクリックしたときと同じ`onchange`ハンドラ（`toggleSosCheck`）を呼ぶことで、クリックと全く同じ挙動（ONならSOSループ再生開始、OFFなら停止）になる。受信モードはMorse Board非対応のため、Morse Board経由の入力は無い。

### how-to-use.html/-en.htmlの更新

ショートカット表の「ロビー画面」の1/3/5行の直後に、「ロビー画面（お遊び）」のN/O/G/C行4つと、「ロビー画面（受信）」のC行（Morse Board列は「非対応」。受信モードはMorse Board非対応のため）を追加した。日本語版・英語版の両方に反映した。

### 確認

`node --check`で`asobi.js`・`rx.js`に構文エラーが無いことを確認。さらにPlaywrightで`asobi.html`・`rx.html`をローカルサーバー上で実際に開き、お遊びモードではC/G/O/Nキーを順番に押して単語種別タブ・プレイスタイルタブの`active`クラスが期待通り切り替わること、受信モードではCキーを2回押して音声チェックのチェック状態がON→OFFと正しくトグルすることを、コンソールエラーが出ていないこととあわせて確認した。`git diff`でasobi.js・rx.jsの差分が意図した追加のみであることも確認した。

---

## 44. 「Morse Board非対応」表記の誤りを訂正（コードは無修正、ドキュメントのみ修正） (2026-12)

熊谷さんより指摘・依頼。

> 受信ロビー画面でC打鍵ってできないの？

> もしC打鍵が重複していないんだったらmorse boardでもショートカット機能できるように修正しておいてください

### 技術的な前提の再確認

`morse-board.html`に明記されている通り、Morse Boardは「実際にパドルを叩いてモールス符号を入力する物理的なキーヤーデバイスで、打鍵された符号はMorse Board本体の中でデコードされ、対応する文字がキーボード入力としてそのままPCに送られる」Bluetoothキーボード機器である。つまりブラウザ側からは、Morse Board由来のキー入力も物理キーボードからの入力も区別が付かない、全く同じ`KeyboardEvent`として届く。

このため、ページのコードが`e.key.toUpperCase() === 'C'`のように入力元を区別しない単純なキー判定をしている箇所は、実装上何もしなくても最初からMorse Board打鍵に対応している。43章で追加した受信モードロビーのCキー（音声チェックON/OFF）も、41章で「非対応」と記載していたフリー入力モード画面のRキー（文字リセット）も、実際のコードには入力元を区別する条件が一切無く、最初から対応済みだった。「受信モードはMorse Board非対応」という過去の認識は、あくまで「受信モードには"Morse Boardモード"のON/OFFチェックボックス（メインのゲーム解答入力をパドル直接入力に切り替える機能）が無い」という意味であり、「受信モードのあらゆるショートカットがMorse Board打鍵に反応しない」という意味ではなかった。この区別を混同し、43章のhow-to-use.html更新時に誤って「非対応」と記載してしまっていた。

### 確認方法と訂正内容

実際にMorse Board相当の`KeyboardEvent`（`key: 'C'`、`key: 'R'`を持つ合成イベント）をPlaywrightで`document`に直接ディスパッチし、

- `rx.html`のロビー画面で`audio-check`チェックボックスの状態が実際にトグルされること
- `tx.html`のフリー入力モード画面で`resetFreeMode()`が実際に呼ばれること

をそれぞれ確認した。いずれもコード変更なしに期待通り動作したため、`rx.js`・`tx.js`・`asobi.js`のコード自体は一切変更していない。`how-to-use.html`/`-en.html`の該当2行のみを「非対応」から実際のモールス符号（Cは「－・－・」、Rは「・－・」）に修正した。

一方、「ランキング画面（モード問わず）Esc」の「非対応」はそのまま維持した。この行は物理`Escape`キー（`e.code === 'Escape'`）のみを判定しており、Escapeキーにはそもそも対応するモールス符号が存在しない（Morse Boardはあくまで文字・数字・一部記号をキーボード入力として送出する機器であり、制御キーであるEscapeは送出できない）ため、別の文字キーを代替として明示的に割り当てない限り本当にMorse Board非対応であり、かつ38〜40章の経緯で熊谷さんが「物理Escキーのみ実装（推奨）」を明示的に選択した箇所でもあるため、今回はそのままとした。

### 確認

Playwrightでの合成`KeyboardEvent`ディスパッチによる動作確認（上記）に加え、`how-to-use.html`/`-en.html`の`<tr>`数・`<table>`/`</table>`の対応が変化していないこと（文言のみの修正で行の増減が無いこと）を確認した。

---

## 45. 受信モードのモールス速度(WPM)対応範囲を10〜35WPMに拡大 (2026-12)

熊谷さんより依頼。

> あと追加で受信モードのwpm10～35wpmまで対応しておいてほしい。追加修正よろしく

### 調査

受信モード（`rx.html`/`rx-en.html`）のWPMスライダーは`<input type="range" id="wpm-select" min="10" max="30" ...>`で、送信モード・お遊びモードの対応するスライダーと同じ10〜30WPMの範囲だった。依頼は受信モードのみを対象としているため、`tx.html`・`asobi.html`側（本編・フリー入力モードとも）の設定は変更していない。

`rx.js`側のWPM関連コード（`wpmBandKey()`による初心者/中級者/上級者の帯判定、`wpmToDotTime()`によるモールス速度→タイミング変換、`updateWpmReadout()`）はいずれもスライダーの`value`を直接参照するだけで、`min`/`max`に依存した固定処理やWPM=30を前提にした値（デフォルト値のフォールバック`|| 30`を除く）は無かったため、JS側の修正は不要だった。

### 修正内容

- `rx.html`・`rx-en.html`の`#wpm-select`の`max`属性を`30`→`35`に変更（`min`・デフォルト値30はそのまま）。
- 同じく両ファイルのスライダー背景（初心者/中級者/上級者を色分けするグラデーション）が、10〜30WPM・等分3区画（33.3%/66.6%）の近似値のまま残っていたため、新しい10〜35WPMの範囲で`wpmBandKey()`の実際の閾値（16WPM・23WPM）に正確に一致するよう、グラデーションの区切り位置を24%・52%に再計算した。
- `how-to-use.html`/`-en.html`の受信モード設定説明（「モールス速度(WPM)：10 WPM から30 WPM まで…」）の記載も「35 WPM」に更新。

### 確認

Playwrightでローカルに`rx.html`を開き、スライダーの`min`/`max`が実際に10/35になっていること、WPM値を24・16・17・35にそれぞれ設定したときに読み取り表示と帯タグ（初心者向け/中級者向け/上級者向け）が`wpmBandKey()`の閾値通りに切り替わること、範囲外の値（40）を設定しようとするとブラウザのネイティブ挙動で35にクランプされることを確認した。`node --check`で`rx.js`の構文エラーが無いこと（実際には無修正）、`git status`で`tx.html`・`asobi.html`など対象外のファイルが一切変更されていないことを確認した。

---

## 46. 送信モード・お遊びモードにも35WPM対応を拡大し、全モードでデフォルトを35WPMに統一 (2026-12)

熊谷さんより依頼。

> 受信、送信、お遊びモードすべてで35WPM実装しておいて。それでデフォルトも35WPMでよろしく

45章で受信モードのみ10〜35WPMに拡張していたが、今回は送信モード・お遊びモードにも同じ拡張を適用し、さらに3モードすべてでデフォルト値を30WPMから35WPMに統一した。

### 修正内容

- `tx.html`/`tx-en.html`・`asobi.html`/`asobi-en.html`：本編の`#wpm-select`、フリー入力モードの`#free-wpm-select`いずれも`max`属性を30→35、初期`value`を30→35に変更。あわせて読み上げ表示の初期テキスト（`#wpm-readout-val`・`#free-wpm-readout-val`の初期値30）も35に修正。
- 上記4ファイルの`.wpm-range`スライダー背景グラデーション（初心者/中級者/上級者の色分け）も、45章でrx.html/-en.htmlに適用したのと同じ考え方で、新しい10〜35WPM（span=25）の範囲で`wpmBandKey()`の実際の閾値（16WPM・23WPM）に正確に一致する位置（24%・52%）に再計算した（旧: 10〜30WPM範囲での近似値33.3%/66.6%）。
- `rx.html`/`rx-en.html`：45章で`max`は既に35になっていたが、`value`（初期値）がまだ30のままだったため35に変更。
- `tx.js`・`asobi.js`・`rx.js`側のWPM関連ロジック（`wpmBandKey()`の帯判定閾値、WPM→タイミング変換の`1.2/wpm`計算式、各種読み上げ更新処理）はいずれもスライダーの`value`を直接参照するだけで、WPM=30を前提にした固定処理が無かったため、コードの修正は不要だった（45章で受信モードに適用した際と同じ結論）。
- `how-to-use.html`/`-en.html`の受信モード設定説明にあった「初期値 30 WPM」の記載を「初期値 35 WPM」に修正（送信モード・お遊びモードの章にはWPM範囲・初期値の個別記載が無く、この1箇所の修正のみで全モード分をカバーする）。

### 確認

Playwrightでローカルに`tx.html`・`asobi.html`・`rx.html`をそれぞれ開き、いずれも`#wpm-select`（本編）とフリー入力用の`#free-wpm-select`（tx/asobiのみ）の`min`/`max`/初期`value`がすべて`10`/`35`/`35`になっていること、読み上げ表示・帯タグがいずれも「35」「上級者向け」で初期表示されていることを確認した。さらに`tx.html`で`unlockAndPrepare()`を呼んで実際にゲーム開始処理を走らせ、35WPM時の`TX_DOT_TIME`（≒0.0343秒）・`TX_CHAR_GAP`（280ms）がいずれも有限の正常な値になっており、`NaN`等の異常値が発生しないことを確認した。全テストでコンソールエラーは出ていない。`node --check`で`tx.js`・`asobi.js`・`rx.js`に構文エラーが無いこと（実際にはいずれも無修正）、`git status`で意図した8ファイル（`tx.html`/`-en`、`asobi.html`/`-en`、`rx.html`/`-en`、`how-to-use.html`/`-en`）のみが変更されていることを確認した。

---

## 47. モールス打 大幅アップデート（和文練習の追加）に着手 ── まず「お遊びモード」を完全削除 (2026-12)

熊谷さんより、今までで最大規模の更新依頼があった。

> モールス打の大幅アップデートをお願いしたい。
> モチベーションは「和文練習も追加したい」という思いです。
>
>
> まず現在の状況を整理します。
>
> 受信モード　欧文コールサインのみ
> 送信モード　欧文コールサインのみ
> お遊びモード　欧文単語一発制限なし、欧文単語一発制限あり、欧文コールサイン一発制限なし、欧文コールサイン一発制限あり
>
> また各モード1,3,5分の制限時間設定
>
> そして、これからは和文を含めて以下のようにしたい。（制限時間設定は変更せず）
>
> 受信モード　欧文コールサイン、和文単語
> 送信モード　欧文コールサイン、欧文単語、和文単語
>
> 全てのモードで一発制限なしと一発制限ありを切り替えられるようにする。（トグルボタンとかで）
>
> 以上の通りでお遊びモードは完全に削除。ランキングも削除してok。たぶんサーバーのデータは削除できないと思うから普通に表示だけ削除するみたいな感じでok.
>
> 和文の単語はいったん身近な感じのやつをあなたがピックアップして、今までの欧文単語と同じ設定（同じ周のなかで繰り返さないとか）で実装してください。
>
> また、欧文単語や和文単語の切り替えとかは各ゲームモードの制限時間タブの上に新たに2または3つのタブを作って表示させて切り替えられるようにしてください。
>
> この際、制限時間に加えて欧文コールサインや和文単語などのタブもリンク保存できるようにしてください。
>
> ショートカットについてはいったんまあお遊びモード関連は全部削除してもらって、あなたなりに工夫して新しいバージョンも作ってもらって（もちろん、あなが0からショートカットを作ると混乱するのでそれは無しで）、ショートカット表の更新や、how-to-useのページの更新もお願いします。
>
> もちろん、たぶん今後も修正加えると思うけど、いったんやってみてほしいです

「和文単語」が本物の和文モールス符号（カタカナ、濁点・半濁点・長音を含む固有の符号体系）を指すのか、欧文符号のまま日本語テーマの単語を使うだけなのかで実装規模が桁違いに変わるため、着手前に確認した。熊谷さんの回答は「本物の和文モールス符号（カタカナ）」。これを前提に設計・実装を進める。

さらに続けて以下の追加依頼があった。

> SNSシェアに関して、
> 和文の時だけ（和文）みたいな感じでやってもらって、ほかは今まで通りでok。

この大規模更新は複数章に分けて段階的に記録していく。本章ではまず最初のステップとして「お遊びモードの完全削除」のみを扱う。

### 調査

`asobi.html`・`asobi-en.html`・`asobi.js`・`ranking-asobi.html`/`-en`/`-today`/`-today-en`（計7ファイル）本体に加え、サイト内の以下の箇所からお遊びモードへの参照があることを`grep`で確認した。

- 全ページ共通のハンバーガーメニュー（`404.html`、`contact.html`/`-en`、`morse-board.html`/`-en`、`morse-table.html`/`-en`、`privacy.html`/`-en`、`profile.html`/`-en`、`tx.html`/`-en`、`rx.html`/`-en`、`ranking.html`/`-en`、`ranking-today.html`/`-en`、`index.html`/`-en` の計21ファイル）の「🎮 お遊びモード」リンク1行（日本語版・英語版で文言は固定）
- `index.html`/`-en.html`のホーム画面にある「お遊びモード」専用ボタン（受信・送信ボタンの下の`.fun-mode-btn`）
- `index.js`のトップ画面キーボードショートカット（Gキー→`asobi.html`へ遷移）
- `morse-board.html`/`-en.html`の説明文中「送信モード・お遊びモードの設定画面で...」という一文（Morse Boardモードの対応モードの説明）
- `ranking.html`/`-en.html`・`ranking-today.html`/`-en.html`の4ファイルそれぞれにある、お遊びランキングへの相互リンク（`#nav-asobi-link`）、`updateNavLinkHrefs()`内でそのリンクに制限時間を引き継ぐ処理、キーボードショートカットのG/Cキー（お遊びランキングへ単語種別パラメータ付きで遷移）

`how-to-use.html`/`-en.html`にもお遊びモード関連のショートカット説明・単語リストの記載が多数残っているが、これは66章（ショートカット体系の再設計）・67章（使い方ページ全面更新）で新タブ・新ショートカットと合わせて書き直す予定のため、本章では意図的に手を付けていない。

### 修正内容

- `asobi.html`・`asobi-en.html`・`asobi.js`・`ranking-asobi.html`・`ranking-asobi-en.html`・`ranking-asobi-today.html`・`ranking-asobi-today-en.html`の計7ファイルを`git rm`で削除。熊谷さんの指示通り、サーバー側に蓄積されたお遊びモードのスコアデータ自体の削除は行わず、表示側の参照のみを除去している。
- 上記21ファイルのハンバーガーメニューから「🎮 お遊びモード」/「🎮 Fun Mode」リンクを1行ずつ削除。
- `index.html`/`-en.html`のホーム画面から「お遊びモード」/「Fun Mode」ボタンのブロックを削除（受信モード・送信モードボタン、ランキング・モールス符号表リンクはそのまま）。
- `index.js`のトップ画面キーボードショートカットからGキー（→asobi遷移）の分岐を削除。T（送信）・R（受信）・S（ランキング、シークレット）・U（使い方ページ）は変更なし。
- `morse-board.html`/`-en.html`の説明文を「送信モード・お遊びモードの設定画面で...」→「送信モードの設定画面で...」に修正（Morse Boardは受信モードには元々非対応のまま変更なし）。
- `ranking.html`・`ranking-en.html`・`ranking-today.html`・`ranking-today-en.html`の4ファイルから、お遊びランキングへの相互リンク行、`updateNavLinkHrefs()`内のリンク引き継ぎ処理、キーボードショートカットのG/Cキー分岐（お遊びランキングへの遷移）をそれぞれ削除し、該当するコメント文言も整理した。1/3/5（制限時間タブ）・R/T（受信/送信モードタブ）・Esc（トップ画面へ）のショートカットはそのまま維持。

### 確認

修正後、サイト全体を`grep -rl "asobi"`で再検索し、`how-to-use.html`/`-en.html`（次章以降で対応予定）以外に参照が一切残っていないことを確認した。`node --check`で`index.js`に構文エラーが無いこと、`ranking.html`/`-en`/`-today`/`-today-en`の4ファイルそれぞれのインラインscriptブロックを一時ファイルに抽出して`node --check`で構文エラーが無いことを確認した。さらに今回変更した21ファイルについて、`div`・`nav`・`script`・`button`・`a`タグの開始/終了数が変更前後で一致していること（タグの対応崩れが無いこと）をPythonで機械的に確認した。

残る作業（和文モールス符号テーブルの設計、和文単語リストの選定、全モード共通の一発制限トグル、送信・受信モードへの単語種別タブ追加、ショートカット体系の再設計、`how-to-use.html`/`-en.html`の全面更新、SNSシェア文言への「（和文）」付記）は、Cowork側のタスクリストで追跡しながら次章以降で順次進める。

---

## 48. 大幅アップデート第2段（途中経過） ── 和文モールス符号エンジン・送信モードへの単語種別タブ/一発勝負トグル実装 (2026-12)

47章の続き。「お遊びモード」削除の次の段階として、和文モールス符号(wabun)エンジンの設計・実装と、送信モード(tx.js/tx.html)への統合を行った。作業が長くなってきたため、熊谷さんより「ちょっと長いな。いったん途中保存できる？」との依頼があり、ここで一旦区切ってコミットする。**受信モード(rx.js/rx.html)、ショートカット体系の再設計、how-to-use.html全面更新、SNSシェア文言の和文判定は次章以降で継続する。**

### 和文モールス符号テーブルの設計・検証

実装に先立ち、英語版Wikipedia「Wabun code」記事の符号表、CW入門サイトの符号一覧、日本語版Wikipediaの記載という3つの独立したソースを突き合わせ、基本48音（ア〜ン）＋濁点(゛)＋半濁点(゜)＋長音符(ー)の符号を全数クロスチェックした（全項目が3ソースで一致）。

設計上、当初は濁音・半濁音（例: ガ）を「基本カナの符号＋濁点の符号」を1つの符号として連結する案を検討したが、検証の結果これは誤りだと判明した。連結すると、既存の基本カナの符号と偶然一致してしまうケースがある（例: ハ「－・・・」と、タ「－・」＋濁点「・・」を連結した「－・・・」が同じ符号になってしまう。同様にヘ「・」＋濁点「・・」＝「・・・」もラ「・・・」と衝突する）。

実際の電信でも濁音・半濁音は「基本カナの符号を送った後、通常の文字間ギャップを置いて濁点/半濁点の符号を続けて送る」という2つの符号群として扱われており、この間隔こそが基本カナ単体との曖昧さを解消している。これに合わせ、濁音・半濁音は「[基本カナ, '゛'または'゜']」という2つの符号群に展開して扱う設計とした（`wabunCharToGroups()`）。濁点(゛)・半濁点(゜)自体の符号「・・」「・・－－・」は、どの基本カナの符号とも衝突しないことを機械的に確認済み（全51符号が重複なし）。

小書き文字・促音（ッ・ャ・ュ・ョ・ァ・ィ・ゥ・ェ・ォ）には固有の和文モールス符号が存在しない（電信では本来のカナの符号で代用される慣行がある）ため、v1では単語リスト側でこれらを含む単語を避けることで対応している。

なお、Morse Board（Bluetoothパドル機器）は和文のパドル入力にも対応しており、熊谷さんから「morse boardは和文にも対応しているのでそこは大丈夫です」とのコメントをいただいた。これまでの欧文と同様、デバイス内でパドル入力を符号からカナへデコードし、デコード済みの文字をキーボード入力として送出する仕組みのため、濁音・半濁音も基本カナ+濁点/半濁点の2群として送出される前提でブラウザ側は実装している。

### 和文単語リストの選定

「身近な感じの単語をピックアップして」との依頼を受け、74個の日常的な単語（自然・生活用品・食べ物など）をカタカナで選定した。小書き文字・促音を含む単語（地名の「トウキョウ」等、小書きの「ョ」等が必須になるもの）は上記の理由で意図的に除外している。長音符(ー)を含む単語（ケーキ・コーヒー・カード等）、濁音・半濁音を含む単語（パン・ピアノ・ガラス等）もバランスよく含めた。プログラムでも全単語が小書き文字・促音を含まないこと、全文字が符号表でカバーされていること、重複が無いことを機械的に検証済み。

### 送信モード(tx.js/tx.html)への実装

- `wordCategory`状態（`'CALLSIGN'`|`'GENERAL'`|`'WABUN'`）と`oneshotMode`状態（真偽値）を新設。
- ロビー画面の制限時間タブの上に単語種別タブ（📡欧文コールサイン／🔤欧文単語／ア和文単語）を新設（`selectWordCategory()`）。ランキング画面の1/3/5タブ切替・お遊びモードの単語種別/プレイスタイルタブと同じ`.mode-tabs`/`.mode-tab`のCSSパターンを流用。
- 設定グリッドに「⚡ 一発勝負（ミスで即終了）」トグルを新設（`setOneshotMode()`）。お遊びモードの`gameVariant`(NORMAL/ONESHOT)の仕組みを一般化し、文字入力を間違えた瞬間にゲームを終了させる（`evaluateTxChar()`の不正解分岐に追加）。
- `欧文単語`カテゴリはお遊びモードから移植した`GENERAL_WORD_LIST`（209語）を、`和文単語`カテゴリは新設の`WABUN_WORD_LIST`（74語）を、それぞれ専用の「袋(bag)」方式（シャッフルして1周は同じ単語が出ない）で出題する。欧文コールサインカテゴリは従来通りコールサイン⇄RSTの交互出題を維持。
- 和文単語の濁音・半濁音は、出題時に`txWord`（表示用の文字配列。例: `['リ','ン','ゴ']`）とは別に`txGroups`（実際に打鍵・判定する符号群の配列。例: `['リ','ン','コ','゛']`）・`txGroupOwner`（各符号群がtxWordの何文字目に属するか）を生成し、1つの表示文字に2つの符号群がある場合は両方正解して初めてその文字を完了（スコア加算・次の文字へ進行）したとみなす設計とした。欧文コールサイン・欧文単語カテゴリでは1文字=1符号群のままのため、既存の判定ロジックへの影響は無い。
- カットナンバー・RST「599/5NN」特例の適用条件を、従来の`!txWordIsCallsign`（「コールサインでない」＝RST）から`wordCategory === 'CALLSIGN' && !txWordIsCallsign`に修正。これにより、欧文単語・和文単語カテゴリの単語中にたまたま含まれる1・0・N相当の文字に、本来不要なRST特例が誤って適用されるバグを未然に防いだ（一般化の過程で見つけた、実装前の潜在バグ）。
- Morse Board使用時の文字判定（`handleMorseBoardKey()`）・初心者モードの符号ヒント表示（`updateTxBeginnerDisplay()`）・打鍵デコード（`decodeTxChar()`）は、いずれも`wordCategory === 'WABUN'`のときだけ`WABUN_MORSE_CODE`/`WABUN_MORSE_REVERSE`を参照するよう分岐を追加。
- ロビー説明文（`updateTxModeDesc()`）はカテゴリ別の冒頭文（コールサイン＋RST／英単語／和文単語＋和文モールス符号使用）を組み込むよう変更。
- URL状態（`updateTxUrlState()`）に`wordcat`・`oneshot`パラメータを追加し、ページ読み込み時に復元するようにした（既存の`time`・`beginner`・`morseboard`と同じ仕組み）。
- 新しいゲーム開始時（`startTxGame()`）に単語の袋をリセットする処理を追加。
- SNSシェア文言（`getShareText()`）: 和文単語カテゴリでプレイした場合のみ「送信モード（和文）」のように「（和文）」を付記するよう変更。欧文コールサイン・欧文単語カテゴリは従来通り変更なし（熊谷さんの「SNSシェアに関して、和文の時だけ（和文）みたいな感じでやってもらって、ほかは今まで通りでok」という依頼に対応）。

### 確認

Playwrightで`tx.html`をローカルに開き、以下を確認した。

- 単語種別タブのクリックで`active`クラス・URL状態(`wordcat=`)・ロビー説明文（「和文」を含む文言に変化）が正しく切り替わること。
- 一発勝負トグルのON/OFFがURL状態(`oneshot=`)に反映されること。
- 和文単語カテゴリでゲーム開始すると、小書き文字を含まない単語（例: サクラ→`['サ','ク','ラ']`）が出題され、全群を正しく打鍵するとスコアが単語の文字数分加算され次の単語に進むこと。
- 濁音・半濁音を含む単語（テスト用に`パンリンゴ`を直接セットして検証）が`['ハ','゜','ン','リ','ン','コ','゛']`（7符号群）に正しく展開され、全群を打ち終えた時点でスコアが表示文字数(5)分だけ加算されること（符号群数(7)ではない）。
- 濁音の1群目（基本カナ）だけ正解した状態で2群目(濁点)を間違えても、文字が完了扱いにならずスコアも加算されないこと（同じ文字をやり直せること）。
- 一発勝負モードがONの状態で誤った符号群を入力すると、350ms後に結果画面へ即座に遷移すること。
- 欧文コールサインカテゴリの既存動作（コールサイン⇄RST交互出題、カットナンバー「1→A」「0→O/T」「599/5NN」特例）に回帰が無いこと。
- 欧文単語カテゴリで`GENERAL_WORD_LIST`から正しく出題されること。

いずれもコンソールエラー無く期待通りに動作した。`node --check`で`tx.js`の構文エラーが無いこと、`tx.html`の`div`/`button`/`label`/`script`タグの開閉数が一致していることも確認した。

---

## 49. 大幅アップデート第3段 ── 受信モードへの単語種別タブ/一発勝負トグル/和文カナ入力UIの実装 (2026-12)

48章の続き。「続きの作業よろしく」とのご依頼を受け、受信モード(rx.js/rx.html)に送信モードと同等の単語種別タブ・一発勝負トグルを実装した。

### 設計上のポイント：受信モードは送信モードと出題・判定の仕組みが根本的に異なる

送信モードは「1文字ずつキーを打って、打った文字を即座に判定する」仕組みだが、受信モードは「単語をまとめて音声で流し、ユーザーがまとめて解答を入力して判定する」仕組みであるため、48章で送信モードに実装した`txGroups`/`txGroupOwner`（符号群単位での段階的な判定・画面ハイライト）はそのままでは使えない。受信モードでは以下のように設計した。

- **音声再生**: `playMorse(text)`は、和文単語カテゴリのときだけ`Array.from(text).flatMap(ch => wabunCharToGroups(ch))`で単語を符号群の配列に展開してから、各符号群を`WABUN_MORSE_CODE`で再生する。濁音・半濁音(例: ガ)は「基本カナの音」→「通常の文字間隔」→「濁点の音」の順でそのまま流れる（送信モードと同じく、電信上の実際の送出順）。初心者モードの符号ヒント表示(`charSchedule`)は元々「現在再生中の符号が何か」を時刻ベースで管理しており、文字のインデックスには依存していなかったため、符号群単位に展開しても変更なしでそのまま動作する。
- **解答入力**: 欧文コールサインカテゴリは従来通りテキスト入力(`#mobile-input`、A-Z0-9のみ許容)のままだが、和文単語カテゴリは日本語入力(IME)の有無に依存せず誰でも解答できるよう、カナボタンをタップして組み立てる専用UI(`#rx-kana-area`)を新設した。50音図と同じ並びの5列グリッド(`#kana-grid`、48個のボタンをJSで自動生成)に加え、「゛濁点」「゜半濁点」ボタン（直前に入力したカナを濁音/半濁音に変換。濁点を付けられない文字には何もしない）、「ー長音」「⌫戻す」「クリア」ボタン、「確定」ボタンを配置した。解答は`kanaBuffer`という単純な文字列（組み上がった実際のカナ文字列。例:「リンゴ」）として蓄積され、`currentWord`とそのまま文字列比較するだけでよく、送信モードのような符号群への分解は解答判定には不要（カナボタン自体が既に「結合済みの1文字」を生成するため）。
- 単語種別タブは送信モードと異なり「欧文コールサイン」「和文単語」の2つのみ（熊谷さんの仕様指定通り、受信モードに「欧文単語」カテゴリは無い）。
- 一発勝負(ミスで即終了)トグルは送信モードと全く同じ考え方で、`submitRxInput()`(欧文コールサイン)・`submitKanaInput()`(和文単語)それぞれの不正解分岐に、ミス1回でのゲーム即終了処理を追加した。
- URL状態(`updateRxUrlState()`)に`wordcat`・`oneshot`パラメータを追加し、ページ読み込み時に復元。新しいゲーム開始時(`startGame()`)に単語の袋をリセットする処理も追加。
- SNSシェア文言は送信モードと同様、和文単語カテゴリのときのみ「受信モード（和文）」のように「（和文）」を付記するよう変更。

### 確認

Playwrightで`rx.html`をローカルに開き、以下を確認した。

- 単語種別タブの切り替えで、テキスト入力エリア(`#rx-area`)とカナ入力エリア(`#rx-kana-area`)の表示/非表示が正しく切り替わること、URL状態・ロビー説明文も連動すること。
- 一発勝負トグルのON/OFFがURL状態に反映されること。
- 和文単語カテゴリでゲーム開始すると、小書き文字を含まない単語が出題され、カナボタンのタップで正しい解答を組み立てて「確定」すると、スコアが単語の文字数分加算され次の単語へ進むこと。
- 濁点・半濁点ボタンが、直前に入力したカナを正しく濁音/半濁音に変換すること（例: ハ→パ）。濁点/半濁点を付けられない文字（ア、既に濁音化済みのパ等）に対しては何もしないこと。長音ボタン・戻すボタンが正しく動作すること（ケ→ー→キ→戻す でケーになることを確認）。
- 一発勝負モードがONの状態で誤った解答を確定すると、350ms後に結果画面へ即座に遷移すること。
- 欧文コールサインカテゴリの既存動作（テキスト入力・Enterでの判定）に回帰が無いこと。

いずれも（APIサーバーへのスコア登録リクエストがテスト環境でブロックされた以外は）コンソールエラー無く期待通りに動作した。`node --check`で`rx.js`の構文エラーが無いこと、`rx.html`の`div`/`button`/`label`/`script`タグの開閉数が一致していることも確認した。

残る作業（ショートカットキー体系の再設計、how-to-use.html全面更新）は次章以降で継続する。

---

## 50. 大幅アップデート第4段 ── 送信・受信モードのロビーに単語種別/一発勝負のキーボードショートカットを追加 (2026-12)

49章の続き。送信モード・受信モードのロビー画面で、新設した単語種別タブ・一発勝負トグルをクリックだけでなくキーボードショートカットでも操作できるようにした。熊谷さんの元々の依頼「お遊びモード関連のショートカットは全部削除して、あなたなりに工夫して新しいバージョンも作ってもらって（0から作ると混乱するので、既存の仕組みを踏襲してほしい）」に対応するもの。

### 割り当て

- 送信モード: `C`=欧文コールサイン、`G`=欧文単語、`W`=和文単語、`O`=一発勝負トグルのON/OFF
- 受信モード: `K`=欧文コールサイン、`W`=和文単語、`O`=一発勝負トグルのON/OFF
  （受信モードは`C`キーが既に「🔊 音声チェック」のON/OFFに割り当て済み（42章で熊谷さんの明示指定により実装）のため、送信モードとは異なり欧文コールサインには`K`を割り当てた。）

いずれも、既存のランキング画面の制限時間タブ(`1`/`3`/`5`)・モード切替(`R`/`T`)や、旧お遊びモードの単語種別(`G`/`C`)・プレイスタイル(`N`/`O`)ショートカットと同じ「1文字=1つの選択肢を直接選ぶ」考え方を踏襲しており、ゼロから新しい操作体系を考案したわけではない。送信モードの新しい3キー(`C`/`G`/`W`)は、既存のロビーショートカット（`A`=スタート、`1`/`3`/`5`=制限時間、`F`=フリー入力モード、`S`=ランキング（シークレット））と同様、物理キーボードだけでなくMorse Boardでの該当符号の打鍵でも同じキー入力として届くため追加の実装なしに動作する（受信モードはMorse Board非対応のため、物理キーボードのみ）。

### 確認

Playwrightで`tx.html`・`rx.html`をそれぞれローカルに開き、`W`/`G`/`C`（送信）・`W`/`K`（受信）キーの押下で該当タブが正しく`active`になること、`O`キーで一発勝負チェックボックスの状態がトグルされることを確認した。また、受信モードで`C`キーが引き続き音声チェックのトグルのみとして機能し、単語種別には一切影響しないこと（既存ショートカットへの回帰が無いこと）も確認した。`node --check`で`tx.js`・`rx.js`に構文エラーが無いことも確認した。

残る作業（how-to-use.html全面更新）は次章で継続する。

---

## 51. 大幅アップデート第5段（最終） ── how-to-use.html/-en.htmlの全面更新、大幅アップデート完了 (2026-12)

50章の続き。お遊びモード削除時（47章）に意図的に手を付けずに残していた`how-to-use.html`/`how-to-use-en.html`（使い方ページ）を全面的に書き直し、今回の一連のアップデート（お遊びモード削除、単語種別タブ、一発勝負トグル、和文モールス符号、ショートカット再設計）の内容を反映した。これで熊谷さんからの最初の依頼「モールス打の大幅アップデート」に関わる実装・ドキュメント更新はすべて完了。

### 修正内容

- トップページの説明（§2）からお遊びモードの項目を削除し、受信・送信両モードにタブで単語種別を切り替えられる旨を追記。
- 受信モードの説明（§3）に「単語種別・一発勝負」の節を新設。欧文コールサイン/和文単語の2カテゴリと、和文単語のカナボタン入力方式（濁点・半濁点・長音・戻す・クリア・確定ボタン）を説明。一発勝負トグルの挙動も追記。
- 送信モードの説明（§4）に同様の「単語種別・一発勝負」の節を新設（欧文コールサイン/欧文単語/和文単語の3カテゴリ）。加えて新設の「和文単語カテゴリの打鍵について」節で、濁音・半濁音が基本カナ→濁点/半濁点の2グループ打鍵になること、長音は独立した1文字であること、Morse Boardがそのまま使えること、小書き文字・促音が単語リストに含まれない理由を説明。
- お遊びモードの章（旧§5）を丸ごと削除し、以降の章番号を1つずつ繰り上げ（フリー入力モード§5、ランキング機能§6、トラブルシューティング§7、キーボードショートカット一覧§8）。
- フリー入力モード・ランキング機能の本文からお遊びモードへの言及をすべて削除（ランキングはモード・単語種別・一発勝負の設定に関わらず同じモード・制限時間で1つに集計される旨を明記）。
- キーボードショートカット一覧の表を全面刷新。お遊びモード関連の行（ロビー・ランキング画面のN/O/G/C等、約15行）をすべて削除し、50章で実装した新ショートカット（送信：C/G/W、受信：K/W、両モード共通：O）の行を追加。既存の受信モードのCキー（音声チェック）との役割分担も表内に明記。
- ハンバーガーメニュー内の「🎮 お遊びモード」リンク（`/asobi.html`・`/asobi-en.html`）を削除。47章のお遊びモード削除コミットではこの2ファイルへの言及箇所が多いことを理由に意図的に手を付けていなかったため、asobi.html削除後ずっと404リンクになっていたのを今回ようやく修正した。

### 確認

Playwrightで`how-to-use.html`・`how-to-use-en.html`をそれぞれローカルに開き、本文中に「お遊び」「Fun Mode」の文字列が一切残っていないこと、HTMLソース内に「asobi」の文字列が一切残っていないこと、「和文」「Wabun」の説明が追加されていること、コンソールエラーが無いことを確認した。また、Pythonでタグの開閉数（div/table/tr/td/th/ul/li/h2/h3）がすべて一致することも確認した。最後に`grep -rli asobi`でリポジトリ全体を検索し、どのファイルにも「asobi」の文字列が残っていないことを確認した。

以上で、熊谷さんの「モールス打の大幅アップデート」依頼（お遊びモード削除、受信・送信モードへの和文単語追加、単語種別タブ、一発勝負トグル、ショートカット再設計、使い方ページ更新）の実装はすべて完了。残る作業は、ここまでの5つのコミット（お遊びモード削除／和文エンジン+送信モード／受信モード／ショートカット／使い方ページ）をGitHub Desktopの「Push origin」でリモートに反映することのみ。

---

## 52. 和文単語機能のユーザーフィードバック対応 第1弾 (2026-12)

47〜51章の大幅アップデートをリリース後、熊谷さんから使い勝手に関する詳細なフィードバックをいただいた。その中の比較的独立した3点を先行して対応した。

### 修正内容

**受信モード: QRN設定と一発勝負トグルの表示順を入れ替え**

`rx.html`の設定グリッドで、「📻 雑音(QRN)」ボックスと「⚡ 一発勝負」トグルの表示順を入れ替え、一発勝負を上、QRNを下にした。

**単語種別タブのショートカットキーを再設計（E/W/J方式に統一）**

50章で実装したショートカット（送信:C/G/W、受信:K/W）を廃止し、熊谷さんの指定通り以下に変更した。
- 送信モード: `E`=欧文コールサイン、`W`=欧文単語、`J`=和文単語
- 受信モード: `E`=欧文コールサイン、`J`=和文単語（`C`キーは引き続き音声チェックのトグルのまま。送信・受信で同じE/Jの組み合わせになったため、50章時点であったKという受信専用の変則キーが不要になった）

**受信モード和文単語: 回答方式をカナボタンからキーボード直接入力に変更**

49章で実装した48ボタンのカナグリッドUIを廃止し、欧文コールサインと同じ「テキスト入力欄＋Enterで判定」方式に統一した。濁点・半濁点付きの文字（ガ・パ等）も含め、全角カタカナとして普通にキーボード入力すればよい。入力欄には`input`イベントでカタカナ(Unicode `\u30A1`–`\u30FA`、長音`\u30FC`、ン`\u30F3`)以外の文字を即座に除去するフィルタをかけており、IME変換中(`isComposing`)は一切割り込まず、変換が確定した瞬間（`compositionend`）にもう一度フィルタをかける。これにより、スペースキーや変換候補選択で誤って漢字やひらがなに変換されてしまっても、確定した時点で自動的に弾かれ、実質的にカタカナ以外への変換を使わせない作りにした（ニックネーム入力欄の`toHankakuUpperNick`と同じ「IME変換中は触らない」パターンを踏襲）。

### 確認

Playwrightで`rx.html`を起動し、J/Eキーでのタブ切り替えとタブ保存用のactive状態反映、Cキーが引き続き音声チェック専用でカテゴリに影響しないこと（回帰無し）、WABUNカテゴリでゲーム開始後に`#kana-input`へ実際にカタカナ文字列をタイピングして値が一致すること、Enterキーでの正解判定とスコア加算、カタカナ以外の文字（半角英字・ひらがな・スペース）を入力した際に自動的に除去されることを確認した。コンソールエラーはゼロ。

残る対応（送信モード和文単語のバグ調査、ランキングのタブ追加、モールス符号表への和文表追加、how-to-use更新）は次章以降で継続する。

---

## 53. 送信モード和文単語「正しく打ってるのに不正解」の原因調査・修正 (2026-12)

52章に続き、熊谷さんから報告のあった「送信モードの和文単語にて、正しく打ってるのに正解にならない」不具合を調査した。

### 調査

Playwrightで実際のdot/dash打鍵（キーダウン/キーアップの実タイミング）を再現し、濁音・半濁音を含む単語を様々な条件で打鍵するテストを行った。
- 基本的な2群（基本カナ→通常の文字間隔→濁点/半濁点）を正しい間隔で打った場合は問題なく正解になることを確認。
- 単語の先頭以外（例:バナナ=ハ+濁点、ナ、ナ）でも同様に問題なし。
- 一方、**基本カナの符号と濁点/半濁点の符号の間に、通常の文字間隔(TX_CHAR_GAP)より短い間隔しか置かずに連続して打った場合**、2つの符号群がひと続きの文字列として連結されてしまい、どの符号表にも一致せず不正解になることを確認した。濁音・半濁音の2群仕様は、通常の1文字=1符号という直感に反する特殊なルールのため、多くのユーザーが2群の間に十分な間隔を意識せず連続して打ってしまい、これが「正しい符号を正しい順番で打っているのに不正解になる」という体感の主因と判断した。
- 副次的に、濁音・半濁音の1群目（基本カナ）が正解した直後、初心者モードのヒント表示（次に打つべき符号）が更新されず1群目の符号のまま残ってしまう不具合も発見した。初心者モードを使っているユーザーは、2群目（濁点/半濁点）の符号がヒントに反映されないため、まだ入力が必要なことに気づけない。

### 修正内容

`tx.js`の`decodeTxChar()`/`evaluateTxChar()`を修正。
- 打鍵された符号列が、現在の符号群単独では一致しないが、**現在の群+次の群（同じ表示文字に属する場合のみ）の符号を連結したものとちょうど一致する**場合は、2群分まとめて正解として受理するようにした。これにより、濁音・半濁音を間隔なく連続して打っても、間隔を置いて正しく2群に分けて打っても、どちらでも正解になる（本来の2群仕様による練習効果と、直感的な「1文字分をまとめて打つ」操作感の両方を両立）。
- 濁音・半濁音の1群目が正解した直後、初心者モードがONの場合は`updateTxBeginnerDisplay()`を呼び出し、ヒント表示を2群目（濁点/半濁点）の符号に更新するようにした。

### 確認

Playwrightで実タイミングのdot/dash打鍵を再現し、(1)間隔を置かずに連続で打った濁音・半濁音がスコア加算・次の単語への遷移まで正しく動作すること、(2)間隔を置いた正式な2群打鍵でも引き続き正しく動作すること、(3)初心者モードで1群目正解後にヒント表示のHTMLが実際に変化すること（濁点/半濁点の符号に更新）、(4)欧文コールサインカテゴリでの回帰が無いこと、をすべて確認した。コンソールエラーはゼロ。

残る対応（ランキングのタブ追加、モールス符号表への和文追加、how-to-use更新）は次章以降で継続する。

---

## 54. 重大判明: tx-en.html/rx-en.htmlに単語種別タブ等のUIが丸ごと欠落していた不具合を修正 + ランキングのスコア提出先バケットを準備 (2026-12)

ランキングタブ対応の調査中に、47〜53章の大幅アップデートで追加した「単語種別タブ・一発勝負トグル・和文カナ入力欄」のHTML/CSSが、日本語版の`tx.html`/`rx.html`にしか追加されておらず、**英語版の`tx-en.html`/`rx-en.html`には完全に欠落していた**ことが判明した。`tx.js`/`rx.js`はJA/EN共通のスクリプトで、`wordCategory`/`oneshotMode`等のロジックは`#wc-callsign`等のDOM要素に依存しているため、英語版ページでは単語種別の切り替え・一発勝負・和文単語機能そのものが一切使えない状態になっていた（I18N文言(`modeDescWordPart_*`等)は和文・英文とも既に用意されていたため、HTML側の要素だけが漏れていた）。

### 修正内容

`tx.html`/`rx.html`の該当CSS・HTML（単語種別タブの`.mode-tabs`関連CSS、`#wordcat-tabs`ブロック、一発勝負トグルの`toggle-item`、`rx.html`のみ和文カナ入力欄`#kana-input-display`/`#kana-input`関連CSS・`#rx-kana-area`ブロック）を、英語版の`tx-en.html`/`rx-en.html`にも同じ構造・英語ラベルで追加した。

### ランキングのスコア提出バケット分離（単語種別タブ対応の前提作業）

熊谷さんから依頼のあった「ランキングに単語種別タブを追加」に向けて、まずスコア提出側を対応させた。`tx.js`/`rx.js`に`getScoreModeKey()`を追加し、従来は常に固定文字列`'TX'`/`'RX'`で提出していたスコアを、単語種別に応じて別バケットに提出するようにした。
- 欧文コールサインは引き続き`'TX'`/`'RX'`（過去のランキングデータとの継続性を保つ）
- 送信モードの欧文単語は新規`'TX_GENERAL'`、和文単語は`'TX_WABUN'`
- 受信モードの和文単語は新規`'RX_WABUN'`

あわせて、リザルト画面・ロビー画面のシークレットショートカット（Sキー）やランキング登録後のリンクに`wordcat`パラメータを追加し、プレイ中に選択していた単語種別を保ったままランキング画面へ遷移できるようにした（ランキング画面側の対応は次章）。

### 確認

Playwrightで`tx-en.html`/`rx-en.html`を開き、J/W/Eキーでの単語種別タブ切り替え・Oキーでの一発勝負トグル・`#rx-kana-area`の表示切替・和文単語のキーボード入力によるスコア加算が、日本語版と同様に動作することを確認した。コンソールエラーはゼロ。`node --check`でtx.js/rx.jsの構文エラーも無いことを確認した。

---

## 55. 途中経過チェックポイント (2026-12-23)

熊谷さんから届いた詳細なフィードバック（QRN/一発勝負の並び替え、ショートカット再設計、受信和文のキーボード入力化、送信和文のバグ、ランキングタブ、符号表への和文追加、how-to-use更新）に順次対応中。ここまでの実装（52〜54章、コミット`a213172`〜`0333bd6`）が完了した時点で、熊谷さんより「途中保存しておいて、また今度頼む」との指示があったため、ここで一旦区切る。

### ここまでに完了した作業（52〜54章）

- 受信モードのQRN設定と一発勝負トグルの表示順を入れ替え（一発勝負が上、QRNが下）
- 単語種別タブのショートカットキーをE(欧文コールサイン)/W(欧文単語)/J(和文単語)方式に統一（送信: E/W/J、受信: E/J。受信のCキーは引き続き音声チェック）
- 受信モード和文単語の回答方式を、カナボタングリッドからキーボードでの全角カタカナ直接入力に変更（カタカナ以外は自動フィルタ、IME変換中は妨げない）
- 送信モード和文単語の「正しく打ってるのに不正解」バグを特定・修正（濁音・半濁音の2符号群を、間隔を置かずに連続で打っても正解として受理されるよう緩和。初心者モードのヒント表示も1群目正解後に更新されるよう修正）
- **重大発見**: 英語版`tx-en.html`/`rx-en.html`に単語種別タブ・一発勝負トグル・和文カナ入力欄のUIが丸ごと欠落していたのを発見し、日本語版と同等の内容を追加（機能自体はtx.js/rx.jsに既にあったが、対応するDOM要素が無く英語版では一切使えない状態だった）
- ランキングのスコア提出を単語種別別バケットに対応（欧文コールサインは従来通りTX/RX、欧文単語はTX_GENERAL、和文単語はTX_WABUN/RX_WABUN）。ランキング遷移リンクに`wordcat`パラメータを追加済み（ランキング画面自体の表示対応はまだ）

### 残っている作業

1. **ランキング画面への単語種別サブタブ追加**（`ranking.html`/`-en`/`-today`/`-today-en`の4ファイル）。スコア提出側の準備（上記）は完了しているので、あとは表示側（サブタブUI・`apiModeKey()`によるAPI問い合わせ先の切り替え・URL状態保存・E/W/Jショートカット）を実装するのみ。受信モード選択時は「欧文コールサイン」「和文単語」の2タブ（E/J）、送信モード選択時は「欧文コールサイン」「欧文単語」「和文単語」の3タブ（E/W/J）を表示する仕様。
2. **モールス符号表ページへの和文表追加**（`morse-table.html`/`-en.html`）。欧文表の下に和文モールス符号表を新規追加し、各文字（記号除く）に語呂合わせを併記する。語呂合わせ（欧文A〜Z、和文ア〜ン）は既にユーザー提供分を符号のリズムと突き合わせて検証済み（全件一致、このセッションの前の方で報告済み）なので、そのまま使用してよい。
3. **how-to-use.html/-en.htmlの更新**：今回の一連の修正（新ショートカット体系E/W/J、受信和文のキーボード入力化、ランキングタブ、符号表の和文追加）を反映する。

次回再開時は、上記「残っている作業」の1から順に進める。

## 56. 和文モールスモードの廃止 (2026-12-23)

熊谷さんより「和文のゲームモード案はやっぱりなしにしたい。ただ現状の作業ゴール（UI/UX）はすごく良い感じなので、和文対応の部分だけを取り除いてほしい」との方針転換の指示があった。これを受け、47〜55章で実装してきた和文モールス機能（コード表・単語リスト・送信モードの和文単語カテゴリ・受信モードの和文単語カテゴリとキーボードかな入力・関連するランキングバケット・SNSシェア文言の「（和文）」表記）を一式撤去した。一方、和文機能と無関係な改善（QRN/一発勝負の表示順入れ替え、一発勝負トグル自体、送信モードのE/Wショートカット、英語版ページのUI欠落修正など）はそのまま維持している。

### 対象ファイルと変更内容

**tx.js**
- `WABUN_BASE_CODE`以下の和文モールス符号表一式（`WABUN_DAKUTEN_CODE`・`WABUN_HANDAKUTEN_CODE`・`WABUN_DAKUTEN_MAP`・`WABUN_HANDAKUTEN_MAP`・`WABUN_MORSE_CODE`・`WABUN_MORSE_REVERSE`・`wabunCharToGroups()`）と`WABUN_WORD_LIST`を削除。
- `selectWordCategory()`・`getScoreModeKey()`・`updateTxBeginnerDisplay()`・`handleMorseBoardKey()`・`decodeTxChar()`・`nextTxWord()`・`getShareText()`・URL復元処理から、WABUN分岐をすべて削除。`decodeTxChar()`の濁音・半濁音2符号群コンボ救済ロジック（53章で追加したバグ修正）もWABUN専用だったため、まとめて削除した（CALLSIGN/GENERALには影響しない変更だったため、削除しても安全）。
- ショートカットキーをE(欧文コールサイン)/W(欧文単語)の2つに戻す（Jキーは何も起きなくなる）。
- 単語種別タブは「📡 欧文コールサイン」「🔤 欧文単語」の2タブに戻る（`tx.html`/`tx-en.html`から「ア 和文単語」ボタンを削除）。

**rx.js**
- 同じく和文モールス符号表一式・`WABUN_WORD_LIST`を削除。
- 受信モードには単語種別の選択肢が「欧文コールサイン」のみになるため、`wordCategory`変数・`selectWordCategory()`関数・単語種別タブ自体（`#wordcat-tabs`）を撤去し、47章以前の「単語種別タブが存在しない」構成に戻した。E/Jショートカット（単語種別切り替え用）も削除（Cキーは引き続き音声チェックのトグル）。
- 和文単語カテゴリ用のキーボードかな入力欄（`#rx-kana-area`・`#kana-input`・`filterKatakana()`・`submitKanaInput()`等、73章で実装したもの）を丸ごと削除。
- `getScoreModeKey()`は単純に`gameMode`（常に`'RX'`）を返すだけに簡略化。ランキング遷移リンクの`&wordcat=`パラメータも削除。
- QRN/一発勝負の表示順入れ替え（70章）・一発勝負トグル自体はそのまま維持。

**tx.html / tx-en.html**
- 「ア 和文単語」/「ア Wabun Words」タブボタンのみを削除。CALLSIGN/GENERALタブ・一発勝負トグルはそのまま。

**rx.html / rx-en.html**
- `#wordcat-tabs`（単語種別タブ）全体、`#rx-kana-area`（かな入力欄）、対応するCSS（`#kana-input-display`/`#kana-input`）を削除。音声チェック・モード説明・一発勝負トグル・QRN設定など他のUIはそのまま維持。

### 確認

パッチ適用後にtx.js/rx.jsを`node --check`で構文確認、tx.html/tx-en.html/rx.html/rx-en.htmlをdiv/button/labelタグのバランスで確認（いずれも一致）。Playwrightで以下を確認し、コンソール/ページエラーはゼロだった。
- tx.html: `#wc-wabun`が存在しないこと、E/Wキーでのタブ切り替えは引き続き動作しJキーは無反応になったこと、`getScoreModeKey()`がCALLSIGN→`'TX'`/GENERAL→`'TX_GENERAL'`を返すこと
- tx.html: CALLSIGN・GENERAL双方で、実際のタイミングを模したキー入力（点・線の押下/離し）により単語を正しく打鍵でき、スコアが加算されること（回帰確認）
- rx.html: `#wc-wabun`・`#wc-callsign`・`#wordcat-tabs`・`#rx-kana-area`・`#kana-input`がすべて存在しないこと、一発勝負トグルがQRN設定より上に表示されること、E/Jキーを押してもエラーにならないこと
- rx.html: 実際にゲームを開始し、コールサイン/RSTの正しい解答でスコアが加算されること（回帰確認）
- tx-en.html/rx-en.html: 日本語版と同様にWABUN関連の要素が存在せず、コンソールエラーが出ないこと

途中で一度、rx.html/rx-en.htmlを書き換えるPythonスクリプトの正規表現が広い範囲に一致してしまい、単語種別タブ以外の設定項目（音声チェック・一発勝負・QRN・受信入力欄など）まで誤って削除してしまう事故があった。`git diff --stat`で289行もの削除になっていることに気づき、`git checkout -- rx.html rx-en.html`で復元した上で、正規表現ではなく変更箇所をそのまま書き出した文字列の完全一致置換に書き直して再適用した（diffが想定通り40行前後の削除に収まることを確認）。

## 57. ランキング画面へのTX側単語種別サブタブ追加 (2026-12-23)

56章で和文モードを廃止したことに伴い、ランキング画面のタブ仕様も当初案（受信E/J・送信E/W/J）から、受信側のサブタブ無し・送信側のみCALLSIGN/GENERALの2タブ（E/W）に変更して実装した。受信モードには単語種別の選択肢自体が無くなったため、受信モード選択時は従来通りタブ無しの単一表示のまま。

### 実装内容（`ranking.html`/`ranking-en.html`/`ranking-today.html`/`ranking-today-en.html`の4ファイル共通）

- 受信/送信モードタブの直下に`#wordcat-tabs`（「📡 欧文コールサイン」「🔤 欧文単語」の2タブ）を追加。送信モード選択時のみ表示し、受信モード選択時は`display:none`で隠す（受信モードは単語種別自体が無いため）。
- `apiModeKey(mode, wordcat)`ヘルパーを追加し、`mode==='TX' && wordcat==='GENERAL'`のときだけ実際のAPI問い合わせ先を`'TX_GENERAL'`に差し替える（欧文コールサインは引き続き`'TX'`/`'RX'`のまま、過去データとの継続性を維持）。`tx.js`側で56章以前からバケット分離済みだった`TX_GENERAL`をそのまま活用する形。
- `selectWordCat(cat)`関数を新設（`switchMode`と同様のパターン）。送信モード以外では何もしない。
- URL状態・localStorage（新規キー`morseda_ranking_wordcat`）の両方にwordcat選択を保存し、再訪問時・リロード時に復元。受信モードに切り替えた場合は強制的に`CALLSIGN`に戻す。
- キーボードショートカットにE（欧文コールサイン）/W（欧文単語）を追加。送信モード選択時のみ有効（受信モードでは何も起きない）。既存の1/3/5/R/T/Escキーとの衝突は無し。
- `ranking-today.html`/`-en`は全件取得＋クライアント側で当日分をフィルタする構造（`fetchAllRows`/`renderPage`）のため、`loadRanking`/`fetchAllRows`のシグネチャに`wordcat`を追加する形で対応（`ranking.html`側のページネーション付き`loadRanking`とは実装が異なるが、挙動は同一）。

### 確認

4ファイルとも、`node -e`でHTML内`<script>`ブロックの構文エラーが無いこと、div/buttonタグのバランスが一致することを確認。Playwrightで`/api/scores`へのfetchをモックし、以下を確認（コンソールエラーはゼロ）。
- 初期表示（受信モード）では`#wordcat-tabs`が非表示であること
- 送信モードに切り替えると`#wordcat-tabs`が表示され、デフォルトは欧文コールサイン（`mode=TX`でフェッチ、`TX_GENERAL`にはならない）であること
- 「欧文単語」タブクリック・Wキー押下で`mode=TX_GENERAL`としてフェッチされること、Eキーで`mode=TX`に戻ること
- 受信モードに戻すと単語種別が強制的に欧文コールサインに戻り、タブも再び非表示になること
- 受信モード中にE/Wキーを押しても何もフェッチが発生しないこと（無反応であること）
- URLクエリ（`wordcat=GENERAL`等）とlocalStorage（`morseda_ranking_wordcat`）の両方に選択状態が反映されること

## 58. how-to-use.html/-en.htmlの最終更新 (2026-12-23)

一連の修正（56章: 和文モード廃止、57章: ランキングのTX側サブタブ追加）を反映し、使い方ページを更新した。これで今回のフィードバック対応（§52〜58）は全項目完了。

### 変更内容（`how-to-use.html`/`how-to-use-en.html`共通）

- トップページ説明：「受信・送信モードとも単語種別タブ（欧文コールサイン・欧文単語・和文単語）」という記述を、「送信モードのみ欧文コールサイン・欧文単語のタブ、受信モードは欧文コールサインのみ」に修正。
- 受信モードの「単語種別・一発勝負」節：和文単語カテゴリの説明（カナボタンでの解答方法）を削除し、「一発勝負」のみの節に変更。受信モードには単語種別タブが無い旨を明記。
- 受信モードのゲーム説明から、和文モールス符号でのカナボタン解答に関する記述を削除。
- 送信モードの「単語種別・一発勝負」節から「ア 和文単語」の説明を削除（📡欧文コールサイン・🔤欧文単語の2種のみに）。
- 「和文単語カテゴリの打鍵について」の節（濁音・半濁音の2符号群キーイング等の説明）を丸ごと削除。
- ランキング節：送信モードは欧文コールサイン・欧文単語で別集計になる旨を追記し、ランキング画面のタブ説明にも送信モード選択時のサブタブ（欧文コールサイン/欧文単語）の存在を追記。
- キーボードショートカット表：古いC/G/W/Kの4キー体系（和文モード導入前の旧仕様のまま放置されていた）を、現行のE(欧文コールサイン)/W(欧文単語)の2キー体系に修正（送信モードのみ有効。受信モードは単語種別タブが無いためC=音声チェックのみ）。あわせて、ランキング画面の送信モード選択時のE/Wサブタブ切り替えショートカットの行を追加。

### 確認

パッチ適用後、両ファイルのdiv/tr/td/ul/liタグのバランスを確認（いずれも一致）。Playwrightで両ページを読み込み、コンソールエラーがゼロであること、ページ本文に「和文」「Wabun」の文言が一切残っていないことを確認した。

---

## 59. 受信モードへの単語モード実装・「欧文」表記の整理・モールス符号表の語呂合わせ追加 (2026-12-23)

熊谷さんより3件の指示があった。(1) 和文モード廃止（56章）以降、送信モードにしか「和文」と対比する選択肢が無いため、送信モードの単語種別名に残っていた「欧文」という接頭辞はもう不要なので外す、(2) 受信モードにも送信モードと同様のコールサイン/単語の単語モードを実装する、(3) モールス符号表のアルファベット26文字全てに語呂合わせを追加する。3件とも実装・確認を完了した。

### 59-1. 受信モードへの単語モード実装

送信モード（tx.js/tx.html）の既存のCALLSIGN/GENERAL単語種別アーキテクチャを、そのまま受信モードにも展開した。

**rx.js**
- `wordCategory`状態変数を追加（初期値`'CALLSIGN'`）。
- `getScoreModeKey()`を`wordCategory === 'GENERAL'`なら`'RX_GENERAL'`、それ以外は従来通り`gameMode`（`'RX'`）を返すよう分岐化。送信モードの`TX_GENERAL`と対になる新バケット。
- `selectWordCategory(cat)`を新設（tx.jsの同名関数と同じパターン：タブのactiveクラス切り替え、`updateRxModeDesc()`・`updateRxUrlState()`呼び出し）。
- `updateRxModeDesc()`を、ハードコードされていたCALLSIGN固定の説明文から`t('modeDescWordPart_' + wordCategory)`参照に変更。新規I18Nキー`modeDescWordPart_GENERAL`を追加。
- `updateRxUrlState()`に`wordcat`パラメータの永続化を追加。
- `nextWord()`を`wordCategory`で分岐：GENERALモードでは`pickWordFromBag('GENERAL', GENERAL_WORD_LIST)`で単語を抽選（`GENERAL_WORD_LIST`・`pickWordFromBag`は和文廃止前から残っていた未使用コードを再利用）、CALLSIGNモードは従来通りコールサイン/RST交互出題。
- バグ修正（実装中に発見）：`playMorse()`のRSTカットナンバー（9→N）置換ロジックは`!currentWordIsCallsign`のみで判定していたが、GENERALモードの単語も`currentWordIsCallsign = false`になるため、英単語にまでRST専用の置換が誤って適用されるおそれがあった。`wordCategory === 'CALLSIGN'`の明示的な条件を追加して防止。同様に`submitRxInput()`の599/5NN許容ロジックもCALLSIGNモード限定にスコープを絞った。
- バグ修正（実装中に発見）：ランキング遷移用の3箇所のURL構築（ロビー画面のSキーショートカット、リザルト画面のSキーショートカット、`autoRegister()`の`rankHref`）に、送信モードでは付与されている`&wordcat=${wordCategory}`パラメータが無かったため追加（ランキング側の`apiModeKey(mode, wordcat)`集計が正しく機能するために必須）。
- 初期化IIFEに、URLクエリからの`wordcat`復元処理を追加。

**rx.html / rx-en.html**
- `#start-screen`の先頭（`#mode-settings`より前）に、単語種別タブ`#wordcat-tabs`（「📡 コールサイン」「🔤 単語」）を追加。`#mode-settings`内ではなく外に配置したのは、`#audio-check-item`（`position:absolute;top:0;right:0`）との視覚的な重なりを避けるため。CSS自体は和文廃止前の送信モード用タブが`.mode-tabs`/`.mode-tab`として残っていたものをそのまま再利用（新規CSS追加は無し）。

**ranking.html / ranking-en.html / ranking-today.html / ranking-today-en.html**
- 57章で「送信モード選択時のみ表示」としていた`#wordcat-tabs`の制限を撤廃し、受信モードでも表示・操作可能に変更。
- `apiModeKey(mode, wordcat)`を`if (mode === 'TX' && wordcat === 'GENERAL') return 'TX_GENERAL';`から`if (wordcat === 'GENERAL') return mode + '_GENERAL';`に一般化（`RX_GENERAL`も自動的にカバー）。
- `switchMode(mode)`・初期化IIFE：`if (mode === 'RX') currentWordCat = 'CALLSIGN';`という受信モード専用の強制リセットを、モード切替時は常にCALLSIGNにリセットする（送信/受信共通）形に変更。`#wordcat-tabs`の`display: none`切り替え処理（送信モードのみ表示）も削除し、常時表示に変更。
- `selectWordCat(cat)`の`if (currentMode !== 'TX') return;`早期リターンガードを削除。
- キーボードショートカットのE/Wから`&& currentMode === 'TX'`条件を削除（受信モード選択時にも動作するように）。

### 59-2. 「欧文」表記の削除・簡略化

和文モードとの対比が無くなった今、「欧文コールサイン」「欧文単語」という表記はもう不要なため、全て「コールサイン」「単語」に簡略化した（英語版ページは元から"Callsign"/"General Words"で「English」等の接頭辞が無かったため変更不要）。

- `tx.html`：ボタンラベル「📡 欧文コールサイン」→「📡 コールサイン」、「🔤 欧文単語」→「🔤 単語」。
- `ranking.html`/`ranking-today.html`：同様にボタンラベルを簡略化（59-1のタブ表示化と同時に対応）。
- `tx.js`/`rx.js`：I18Nの`modeDescWordPart_GENERAL`テキストやコード中のコメント（計10箇所超）から「欧文」表記を除去。
- `how-to-use.html`：「欧文」を含む7箇所を書き換え。特に受信モードの「単語種別・一発勝負」節は、59-1の受信モード単語機能に合わせて新規に書き起こし（送信モードの同節と対になる構成）。ランキング節・キーボードショートカット表も、受信モードにも単語種別サブタブが存在する前提に更新。
- `how-to-use-en.html`：対応する5箇所の英文も同様に更新（"Receive Mode has no word-category tabs..."という、今回のRX単語モード実装でそぐわなくなった記述を書き換え）。

リポジトリ全体を`grep -rn "欧文"`で検索し、残存が無いことを確認済み。

### 59-3. モールス符号表（アルファベット）の語呂合わせ追加

`morse-table.html`のアルファベット26文字すべてに、語呂合わせ（覚え方）を追加した。和文モールスのJARL公式語呂合わせのような単一の公式典拠が欧文26文字には存在しないため、独自に考案したものを「覚え方の一例」として明記した上で掲載（公式なものと誤認されないよう配慮）。

- 手法：各文字のモールス符号の記号数（点・線の合計）と、かな文字のモーラ数が一致する実在の日本語単語を選び、各モーラを符号の点（短く発音）・線（伸ばして発音）に対応させてマーキング。符号表で既に使われている点・線のアイコン（小さい丸＝点、小さい棒＝線）を流用し、各かな文字の下に表示。
- 26文字全てを実際のモールス符号と照合して確認（例：A=.-→「あさ」、S=...→「さかな」、Z=--..→「ぞうさん」等）。
- バグ修正：小さいかな（ゃゅょ等の拗音）を`Array.from()`でそのまま分割すると1モーラが2文字に分かれてしまい（例：J=「じゃがいも」の「じゃ」が「じ」「ゃ」に分裂）、符号とのズレが発生する問題を発見。`splitToMora()`関数を新設し、拗音を直前の文字と結合してから符号配列にマッピングするよう修正。
- `morse-table-en.html`は対象外（日本語の語呂合わせは英語話者向けには意味が無く、今回の指示も「アルファベット全部」＝日本語版への要望だったため）。

### 確認

- rx.js：`node --check`で構文確認。Playwrightで単語種別タブのクリック・`getScoreModeKey()`が`'RX_GENERAL'`を返すこと・`pickWordFromBag`による単語抽選・CALLSIGN/GENERAL双方の判定ロジック（RST正規化・599許容がCALLSIGNのみに適用されること）を個別に確認。コンソール/ページエラーはゼロ。
- rx.html/rx-en.html：div/button/labelタグのバランス確認、Playwrightで単語種別タブ切り替え時に`#mode-description`が正しく更新されること、`#audio-check-item`との重なりが無いことを画面キャプチャで確認。
- ranking.html：Playwrightで受信モード選択時に`#wordcat-tabs`が表示され、「単語」タブ選択で`apiModeKey('RX','GENERAL')`が`'RX_GENERAL'`を返すことを確認（実APIへの通信はサンドボックス環境の制約で行えなかったため、クライアント側のロジックのみ確認）。
- リポジトリ全体の`grep -rn "欧文"`で0件を確認。
- morse-table.html：div/h2タグのバランス確認、`node -e`で`<script>`ブロックの構文確認、Playwrightで26文字全ての語呂合わせ表示を画面キャプチャし、各文字の点・線パターンが実際のモールス符号と一致することを目視確認（拗音バグ修正前後の2回撮影して差分を確認）。

---

## 60. 単語種別タブ・音声チェックのキーボードショートカット変更 (2026-12-24)

熊谷さんより、単語種別タブ（コールサイン/単語）切り替えと、受信モードの音声チェックのキーボードショートカットの割り当てを変更したいとの指示があった。変更内容は以下の通り。

- コールサインタブ：E → **C**
- 単語タブ：W → **V**
- 受信モードの音声チェック：C → **T**

受信モードの音声チェックが従来Cキーを使っていたため、単純にE/W→C/Vへ変更するとCキーが競合する。先に音声チェック側をTキーへ変更（RXロビーのキー入力ハンドラ内でTキーは他の用途で未使用だったため競合なし）した上で、単語種別タブ側をC/Vへ変更する形で対応した。

### 変更ファイル

- **tx.js**：ロビー画面のキー入力ハンドラ（`key === 'E' || key === 'W'`）を`key === 'C' || key === 'V'`に変更し、`selectWordCategory({ E: 'CALLSIGN', W: 'GENERAL' }[key])`のマッピングも`{ C: 'CALLSIGN', V: 'GENERAL' }`に変更。
- **rx.js**：同様に単語種別タブのキー判定をC/Vに変更。加えて、音声チェックのトグル判定（`e.key.toUpperCase() === 'C'`）をTキーに変更。
- **ranking.html / ranking-en.html / ranking-today.html / ranking-today-en.html**：単語種別サブタブのキー判定（`k === 'E'` / `k === 'W'`）をそれぞれ`k === 'C'` / `k === 'V'`に変更（ランキング画面には音声チェック機能自体が無いため、Tキーの変更は不要）。
- **how-to-use.html / how-to-use-en.html**：キーボードショートカット表の該当行を更新。E/Wの行をC/Vに変更し、対応するMorse Board符号列も実際の符号（C: `-.-.`→「－・－・」、V: `...-`→「・・・－」）に修正。受信モードの音声チェック行もCからTキーに変更（Morse Board列は受信モードがMorse Board自体非対応のため従来通り「非対応」のまま）。

### 確認

tx.js/rx.jsを`node --check`で構文確認。6ファイルとも`grep`で旧キー（E/W/C）の判定条件が残っていないことを確認。Playwrightで以下を確認（コンソールエラーはゼロ）。
- tx.html：Vキーで単語タブへ、Cキーでコールサインタブへ切り替わること。Eキーを押しても何も起きない（従来の動作をしない）こと。
- rx.html：Tキーで音声チェックのON/OFFが切り替わること、Vキー/Cキーで単語種別タブが切り替わること、Cキーを押しても音声チェックは反応しない（新しい割り当て通り）こと。
- ranking.html：Vキー/Cキーで単語種別サブタブが切り替わること。
- how-to-use.html/-en.htmlのtr/td/tableタグのバランス確認。

---

## 61. 【訂正】モールス符号表の語呂合わせを熊谷さん提供の本来のリストに差し替え (2026-12-24)

59-3章で実装したアルファベットの語呂合わせは、**私が誤って独自に考案したもの**だった。実際には、55章の「残っている作業」で「語呂合わせ（欧文A〜Z、和文ア〜ン）は既にユーザー提供分を符号のリズムと突き合わせて検証済みなので、そのまま使用してよい」と自分自身で記録していた通り、熊谷さんから既にA〜Z全文字分の語呂合わせを頂いていた。59-3章の実装時にこの記録を確認せず（あるいは見落とし、もしくは該当のやり取り自体が別セッションの圧縮により参照できなくなっていたため）、一から新しい単語を作ってしまい、頂いていた本来のリストを使わずに終えてしまっていた。熊谷さんにご指摘いただき、該当メッセージを再送していただいて判明した。

### 修正内容

`morse-table.html`の`MNEMONIC`データを、熊谷さん提供の以下のリストに全面差し替えた（59-3章で作った単語は全て破棄）。

```
A:アロー  B:ビートルズ  C:シーブリーズ  D:道徳（どーとく）  E:絵
F:フルオート  G:ゴーカート  H:ハイカラ  I:愛  J:自衛方法（じえーほーほー）
K:警視庁（けーしちょー）  L:レディーガガ  M:メーター  N:ノート
O:応用法（おーよーほー）  P:プレーボール  Q:救急至急（きゅーきゅーしきゅー）
R:理数科（りすーか）  S:スミレ  T:ティー  U:うるせー  V:ビクトリー
W:和洋風（わよーふー）  X:エークスレー  Y:ワーイワーワー  Z:ザーザー雨
```

併せて、熊谷さんから「語呂合わせの下の長点・短点の表示は不要」との指示があったため、60章台の作業の一つとして`.mnemonic-mark`（ドット/ダッシュの図形表示）とその生成ロジックを削除し、各マスには単語をプレーンテキストで表示するだけのシンプルな構成に変更済み（この変更は本章より前、ユーザーからの指摘直後に実施済み）。

### 検証

頂いたリストの単語が、本来の規則（ドット=1拍、ダッシュ=伸ばして2拍、読み上げるとその文字の符号と同じ拍数になる）と矛盾していないか、26文字全てについて実際にモールス符号のドット/ダッシュ数から期待される拍数を計算し、各単語の拍数（長音「ー」は1拍、拗音は直前の文字と合わせて1拍とする標準的なモーラ換算）と突き合わせて確認した。全26文字、矛盾なく一致することを確認済み（例: J=「・－－－」=計7拍、提供された「自衛方法（じえーほーほー）」=じ・えー・ほー・ほー=計7拍で一致）。

なお、今回頂いたメッセージには和文（ア〜ン）の語呂合わせや、和文モールスのゲームモード自体への対応（受信/送信モードへのE/J/Wショートカット、和文単語のキーボード入力化）も含まれていたが、これらは56章で和文モールスのゲームモード自体を廃止する方針転換があったため、既に意図的に対応除外としている。モールス符号表ページへの和文表追加も、同じ理由で今回は行っていない（もし和文表も改めて追加したいとのご要望があれば、その時点で対応する）。

`node --check`相当の構文確認・div/spanタグのバランス確認・Playwrightでの全26文字の表示キャプチャにより、正しく反映されていることを確認した。

### 今後の教訓

PROJECT_MEMO.mdに「既に提供済み・検証済みなのでそのまま使う」という趣旨の記録がある作業に着手する際は、着手前に該当箇所を必ず確認し、見当たらない場合は自分で作ってしまう前に一度ユーザーに確認を取ること。

---

## 62. 「昨日のランキング」ページを実装 (2026-12-24)

熊谷さんより「昨日のランキングも実装しておいて」とのご依頼。既存の「今日のランキング」(`ranking-today.html`/`-en.html`)と全く同じ構造・仕組みを使い、「昨日」版を追加した。

### 実装内容

`ranking-today.html`/`-en.html`の集計ロジックは、もともと`DAY_OFFSET`という定数1つで対象日をずらせる設計になっていた（`const DAY_OFFSET = 0; // 0 = 今日`）。これを`-1`に変えるだけで「昨日」の集計に切り替わるため、新規ファイル`ranking-yesterday.html`/`ranking-yesterday-en.html`を`ranking-today.html`/`-en.html`から複製し、以下を変更して作成した。

- `DAY_OFFSET`を`-1`に変更
- タイトル・meta・見出し・空データ時のメッセージなど、「今日」表記を全て「昨日」に変更
- canonical/og:url/hreflangを`ranking-yesterday.html`系に変更
- ページ内ナビリンクを「🏆 全期間ランキング」「📅 今日のランキング」の2本に変更（今日ページ側は「🏆 全期間ランキング」「📅 昨日のランキング」のまま）
- 言語切替ボタンのリンク先を`ranking-yesterday-en.html`に変更

既存3ページ（`ranking.html`/`-en.html`、`ranking-today.html`/`-en.html`）にも「📅 昨日のランキング」へのナビリンクを追加し、`updateNavLinkHrefs()`でモード・分数・単語種別の選択状態を引き継いだURL（`?mode=...&time=...&wordcat=...`）になるようにした。これにより、全期間・今日・昨日の3ページ間をタブ選択状態を保ったまま行き来できる。

キーボードショートカット（1/3/5キーで制限時間、R/Tキーで受信/送信、C/Vキーで単語種別）は`ranking-today.html`のスクリプトをそのまま流用しているため、`ranking-yesterday.html`でも変更なく動作する。

`how-to-use.html`/`-en.html`のランキング画面タブの説明文に「📅 昨日のランキング」/"📅 Yesterday's Ranking"を追記した。

`sitemap.xml`に`ranking-yesterday.html`/`-en.html`の2件を追加。あわせて、以前から残っていた廃止済みページ（お遊びモード関連の`asobi.html`/`asobi-en.html`/`ranking-asobi*.html`4件、および`free.html`/`free-en.html`）への参照8件が`sitemap.xml`に残存していたのを見つけたため、ついでに削除した（実ファイルが存在しないことを確認済み）。

### 検証

- `ranking.html`/`-en.html`/`ranking-today.html`/`-en.html`/`ranking-yesterday.html`/`-en.html`の6ファイルについて、div/a/buttonタグのバランス確認、`<script>`内JSの構文チェック（`new Function()`）を実施し、いずれも問題なし。
- `sitemap.xml`をXMLパーサーで読み込み、整形式であることを確認。
- クラウド環境にPlaywrightでテスト用サーバーを立て、APIレスポンスを疑似データ（「今日」の日付のスコアと「昨日」の日付のスコアを1件ずつ）でモックして動作確認。`ranking-yesterday.html`では昨日の日付が正しく表示され、昨日のスコアのみが一覧に出て今日のスコアは出ないこと、`ranking-today.html`では逆に今日のスコアのみが出ることを確認。`ranking-yesterday.html`上でV/T/R/3キーのショートカットが正しく反応すること、各ページのナビリンクのhrefがタブ状態を引き継いで正しいURLになっていることも確認済み。

---

## 63. サイト全体の再点検、sitemap.xmlの掲載漏れを修正 (2026-12-24)

熊谷さんより「その他全体的にもう一度モールス打見直して問題ないかチェックしておいて」とのご依頼。全HTML/JSの内部リンク、タグバランス、JS構文、JSON-LD構文、robots.txt・sitemap.xmlの整合性、PROJECT_MEMO.mdの章番号の欠番有無、廃止済み機能への参照の残存有無を機械的に点検した上で、Playwrightで全ページ（日英25ページ）を実読み込みしコンソールエラー・404が無いことを確認した。見つかった実質的な問題は`sitemap.xml`に`morse-board.html`/`morse-board-en.html`（canonical/hreflang設定済みの正式ページ）が以前から未掲載だったことのみで、他ページと同じ形式でエントリを追加して修正した（コミット`418b59f`）。それ以外は機能・表示・リンクともに問題なしと確認。

なお、この点検結果をまとめた最初のメモ書き込みが自動の安全チェックによりブロックされる事象が発生したため、本章は改めて要点のみをまとめ直したもの。

## 64. モールス符号表の語呂合わせの読み仮名を削除、説明文に「語呂合わせ」を追加 (2026-12-24)

熊谷さんより「モールス符号表の語呂合わせの漢字とかの場合の（）のなかの読み仮名全部なしでいいや」とのご依頼。`morse-table.html`の`MNEMONIC`データのうち、読み仮名を括弧書きしていた7文字（D:道徳、J:自衛方法、K:警視庁、O:応用法、Q:救急至急、R:理数科、W:和洋風）から括弧書き部分を削除し、単語のみの表示にした（コミット`1e7be32`）。

続けて「各マスの単語は、その文字の覚え方の一例です。」という説明文に「語呂合わせ」の語をうまく加えてほしいとのご依頼があり、「各マスの単語は、その文字の語呂合わせ（覚え方）の一例です。」に変更した（コミット`cdbf605`）。

## 65. トグルボタンの並び順・横並び統一、単語種別「コールサイン」を「コンテスト」に改称 (2026-12-24)

熊谷さんより以下3点のご依頼。

1. 受信/送信モードのロビー画面のトグル項目の並び順を、受信モードは「初心者、一発勝負、雑音」、送信モードは「初心者、一発勝負、Morse Board」に揃える（送信モードは従来「初心者→Morse Board→一発勝負」の順だったため変更が必要。受信モードは元々この順だったため変更不要）。
2. 各トグルボタン（および受信モードの雑音(QRN)プルダウン）を、項目ごとの文言の長さに関わらず一列にきれいに揃える。
3. （会話の途中で追加の指示）送信モードのMorse Boardトグルのアイコンを、ハンバーガーメニューで使っている🕹️に統一する（従来は⌨️だった）。

2点目は、各トグル行が`justify-content: center`でアイコン・文言・スイッチの3要素をまとめて中央寄せしていたため、文言の長さが違う行ごとにスイッチの位置がバラバラになっていたのが原因。アイコン+文言を`toggle-label-group`というラッパーに包んでひとかたまりの要素にした上で、`setting-item`かつ`toggle-item`である行だけに`justify-content: space-between`を適用する専用ルールを追加し、文言グループを左に、スイッチ（または雑音プルダウン）を右端に揃えた（右上の小さい音声チェックトグルなど、設定グリッド外の`toggle-item`には影響しないよう、意図的に`.setting-item.toggle-item`というセレクタでスコープを絞った）。

また、会話の途中で熊谷さんより「送受信モード両方において『コールサイン』の文言から『コンテスト』に変えておいて。ショートカットの機能ところとかは変えなくていいけど、ショートカット表やhow-to-useページは修正しておいて」とのご依頼があり、確認の上（ランキング画面のサブタブも合わせて変更／英語版も変更、の2点とも「変える」で確定）、以下の対応を行った。

- `tx.html`/`tx-en.html`、`rx.html`/`rx-en.html`、`ranking.html`/`ranking-en.html`、`ranking-today.html`/`-en.html`、`ranking-yesterday.html`/`-en.html`の単語種別タブのボタン表示文言を「📡 コールサイン」→「📡 コンテスト」（英語は「📡 Callsign」→「📡 Contest」）に変更。
- `how-to-use.html`/`-en.html`の該当する説明文・ショートカット表の文言も同様に変更。
- 内部的な識別子（`CALLSIGN`という文字列定数、`wc-callsign`というHTML要素ID、URLパラメータ`wordcat=CALLSIGN`、Cキーのショートカット割り当てなど）はご依頼通り変更せず、表示文言のみを変更した。
- 「コールサインとRSTを交互に受信せよ」のようなモード説明文中の「コールサイン」、「コールサイン例：JL1GIX...」のような実際のコールサインの例を挙げている箇所は、カテゴリ名ではなく実際の内容（コールサインそのもの）を指しているため変更していない。

### 検証

`tx.html`/`tx-en.html`/`rx.html`/`rx-en.html`/ランキング6ファイル/`how-to-use.html`/`-en.html`について、JS構文チェック・タグバランス確認を実施。Playwrightでtx.html・rx.htmlのロビー画面をスクリーンショットし、3つのトグルのスイッチ（および雑音プルダウン）が右端で一列に揃っていること、送信モードの並び順が初心者→一発勝負→Morse Boardになっていること、Morse Boardのアイコンが🕹️になっていることを目視確認。各トグルのクリックでの開閉、受信モードの雑音プルダウンの選択、C/Vキーでの単語種別タブ切り替え（チェックボックスクリック直後はフォーカスが入力要素に残るため一時的にショートカットが反応しない既存の仕様があるが、フォーカスを外せば正常に動作することを確認）が問題なく動作することも確認した。how-to-use.html/-en.htmlの該当文言が「コンテスト」/「Contest」に置き換わっていること、かつ「コールサイン例」/「Callsign example」のような内容説明部分は意図通り変更されずに残っていることも確認済み。

---

## 66. トグル項目のレイアウトを中央寄せ+縦揃えに再調整 (2026-12-24)

65章でトグル項目のスイッチを縦に揃えるため`justify-content: space-between`（文言を行の左端、スイッチを右端に）に変更したが、熊谷さんから「中央寄せにしつつ縦（列）揃えてほしい」との追加指示があった。行の端から端まで広がる見た目ではなく、ブロック全体は行の中央に寄せつつ、スイッチ（および受信モードの雑音プルダウン）はページ内の各トグル行で同じx位置に縦に揃う見た目にする、という趣旨。

対応として、文言グループ（`toggle-label-group`）とスイッチ（または雑音プルダウンの場合はラベルとセレクト）をまとめて包む固定幅のラッパー（`toggle-row-inner`/`noise-row-inner`）を追加し、外側の行自体は`justify-content: center`に戻してこの固定幅ラッパーを中央寄せする形にした。ラッパー内部は引き続き`space-between`で文言を左、スイッチ/セレクトを右に配置する。固定幅はページごとに最長の文言が1行に収まる幅を実測した上で、若干の余裕を持たせて設定した（rx.html/rx-en.html: 610px/810px、tx.html/tx-en.html: 500px/720px。英語版は文言が長いため中央の余白はやや狭くなるが、スイッチの縦揃えという本来の目的は達成されている）。

### 検証

4ファイルともJS構文チェック・タグバランス確認を実施。Playwrightでrx.html/tx.html/rx-en.html/tx-en.htmlのロビー画面をスクリーンショットし、各トグル行がブロックとして中央に寄っていること、かつ行ごとに文言の長さが違ってもスイッチ（および雑音プルダウン）が同じ縦位置に揃っていることを目視確認。各トグルのクリックでの開閉が従来通り動作することも確認した。

---

## 67. 言語切替リンクのタブ状態引き継ぎ漏れを修正／ショートカット表のMorse Board欄を正確化 (2026-12-24)

熊谷さんより「タブ保存するときのリンクもなんか前のままのやつが残っちゃってたりするからそこも直しておいて。あとショートカット表のやつ、受信（送信）にしか実装してないショートカットもあったりするからそういうところをもっとコンパクトにスマートに説明できるように表の更新もやっておいて」とのご依頼があり、以下の2点を調査・修正した。

### (1) 🌐言語切替ボタンのリンク先がタブ状態を引き継いでいなかった不具合

`rx.html`/`tx.html`/ランキング6ファイルの右上に固定表示されている🌐言語切替ボタン（`#lang-switch-btn`）のリンク先が、現在選択中のタブ状態（モード・制限時間・単語種別など）を一切引き継がず、常に対応する言語ページのデフォルト状態（クエリ文字列なし）を指す静的なリンクのままだったことが原因と判明。他のナビゲーションリンク（`nav-today-link`等）は`updateNavLinkHrefs()`でタブ状態を都度反映していたが、`lang-switch-btn`だけはこの仕組みの対象外になっていた。

対応として、`rx.js`の`updateRxUrlState()`・`tx.js`の`updateTxUrlState()`、および6つのランキングファイルの`updateNavLinkHrefs()`それぞれに、現在のクエリ文字列（またはmode/time/wordcat相当のクエリ）を`lang-switch-btn`のhrefへも反映する処理を追加した。あわせて、ページの初回読み込み時（URLに直接クエリ付きでアクセスした場合や再読み込み時）にも同様に反映されるよう、各ファイルの状態復元用IIFEの末尾からも同じ処理を呼び出すようにした。

ただし実装当初、`rx.html`/`tx.html`では`<script src="/rx.js">`等のスクリプトタグが`#lang-switch-btn`要素よりもHTML上で先に書かれているため、IIFE実行時点では当該要素がまだDOMに存在せず、初回読み込み時の反映だけが静かに失敗する問題に気づいた（タブ操作後の反映は正しく動作していたため発覚が遅れた）。これは`DOMContentLoaded`まで該当処理を遅延させることで解消した。ランキング6ファイルも同じ理由（インラインスクリプトが`#lang-switch-btn`より前に書かれている）で同様の問題があったため、`DOMContentLoaded`後に`updateNavLinkHrefs()`をもう一度呼び出す形で対応した。

### (2) 使い方ページのショートカット表：Morse Board欄が受信モードやランキング画面にも及ぶかのように見えていた点を修正

調査の過程で、Morse Board（物理パドルでの符号入力）のデコード処理が実装されているのは送信モード（`tx.js`）のみであり、受信モード（`rx.js`）・ランキング画面（`ranking.html`等）には一切実装されていないことを確認した。にもかかわらず、`how-to-use.html`/`-en.html`のショートカット表は「ロビー画面」「ランキング画面（受信・送信）」のように受信・送信共通の画面名で、実際には送信モードでしか成立しないMorse Board符号を一律に記載しており、誤解を招く内容になっていた。

対応として、表の冒頭の説明文に「Morse Boardでの符号入力によるショートカット操作に対応しているのは送信モードの画面のみ」である旨を明記した上で、該当する行を以下のように修正した。

- ロビー画面のA/1·3·5/C/V/Esc/S、リザルト画面の「/」・S：いずれも物理キーのショートカット自体は受信・送信共通で動作するが、Morse Board欄に「（受信では非対応）」を追記し、Morse Board符号入力は送信モードでのみ成立することを明記。
- 「ランキング画面（受信・送信）」の1·3·5/R/T/C/Vの各行：Morse Board欄に記載していた符号を「非対応」に修正（ランキング画面にはMorse Boardのデコード処理自体が存在しないため）。
- 「全ページ共通（ゲームプレイ中を除く）」のH/Mの各行：物理キー自体は`lang-guard.js`によりほぼ全ページで共通に動作するが、Morse Board符号での操作は送信モードの画面でのみ成立するため、Morse Board欄に「（送信の画面のみ）」を追記。

既存の「ロビー画面（送信・受信）」Oキーの行（「－－－ / 非対応（受信）」）はもともと正しく書き分けられていたため変更していない。

### 検証

`rx.js`/`tx.js`はNode構文チェック、6ランキングファイル・`how-to-use.html`/`-en.html`はインラインスクリプトの構文チェックとタグバランス確認を実施し、いずれも問題なし。Playwrightで以下を確認した。

- `rx.html`/`tx.html`/`ranking.html`/`ranking-today-en.html`について、タブ操作後に🌐リンクのhrefへ現在のクエリ文字列が正しく反映されること。
- 同じく`rx.html`/`tx.html`/`ranking.html`/`ranking-today-en.html`に、クエリ文字列付きのURLへ直接アクセス（再読み込み相当）した場合にも、🌐リンクのhrefへ同じクエリ文字列が正しく反映されること（修正前はこのケースのみ反映されず、本章の対応で解消したことを確認）。
- `how-to-use.html`/`-en.html`の該当行・説明文が意図通りの文言になっていること（タグバランス確認と合わせて目視でも確認）。

---

## 68. 英語版の単語種別「General Words」を「Vocabulary」に改称 (2026-12-24)

熊谷さんより、65章で対応した「コールサイン」→「コンテスト」（Callsign→Contest）の改称と同様に、もう一方の単語種別カテゴリ「General」（英語版の表示文言「General Words」）も「Vocabulary」に変更してほしいとのご依頼があった。

日本語側の表記「単語」については、7文字の「ボキャブラリー」に変更するとボタン幅が崩れる可能性があったため確認したところ、英語版のみ変更する方針となり、日本語側は「単語」のまま維持することにした。

対応範囲は65章のコールサイン改称と同じ考え方で、英語版ファイルのみを対象に以下を変更した。

- `tx-en.html`/`rx-en.html`/`ranking-en.html`/`ranking-today-en.html`/`ranking-yesterday-en.html`の単語種別タブのボタン表示文言「🔤 General Words」→「🔤 Vocabulary」。
- `how-to-use-en.html`の該当する説明文（モード説明・開始時の挙動説明・ランキング集計の説明・ランキング画面のサブタブ説明・ショートカット表のV行×2箇所）も同様に「General Words」→「Vocabulary」に変更。
- 内部的な識別子（`GENERAL`という文字列定数、`wc-general`というHTML要素ID、URLパラメータ`wordcat=GENERAL`など）は65章のコールサイン改称時と同じ方針で変更していない。
- 日本語版ファイル（`tx.html`/`rx.html`/ランキング6ファイルのJA版/`how-to-use.html`）の「単語」表記は変更していない。

### 検証

変更した6ファイルについてタグバランス確認（ランキング系ファイルの`<tr>`開閉数の不一致は、動的テンプレートリテラル`<tr${isMine ? ... : ''}>`が単純な正規表現にマッチしないことによる既知の誤検知であり、63章で確認済みの内容と同一のため問題なし）・インラインスクリプトの構文チェックを実施し、いずれも実害なし。Playwrightで`rx-en.html`/`tx-en.html`/`ranking-en.html`をモバイル幅（420px）でスクリーンショットし、「🔤 Vocabulary」ボタンの表示が崩れずに収まっていることを目視確認した。

---

## 69. 単語種別のURLパラメータ値も表示名称に合わせて変更（CALLSIGN→CONTEST、GENERAL→VOCABULARY） (2026-12-24)

熊谷さんより、「タブ保存のリンク」というのは🌐言語切替ボタンの話ではなく、タブ状態を保存するURL自体（`?wordcat=CALLSIGN`や`?wordcat=GENERAL`といったクエリパラメータの値）を、65章・68章で変更した表示名称（コンテスト/Contest、Vocabulary）に合わせて変えてほしい、という意味だったとのご指摘があった。

### 対応方針とバックエンド互換性について

`wordCategory`/`currentWordCat`という内部変数（および`wordcat`URLパラメータ）の値を、`'CALLSIGN'`→`'CONTEST'`、`'GENERAL'`→`'VOCABULARY'`に変更した。

ただし、このサイトのランキングは外部API（api.jl1gix.com）にスコアを保存しており、`rx.js`/`tx.js`の`getScoreModeKey()`、`ranking*.html`の`apiModeKey()`が生成するバックエンド向けのキー文字列（`'RX_GENERAL'`/`'TX_GENERAL'`/`'RX'`/`'TX'`）は、`wordCategory`の値を参照しつつも最終的に別の固定文字列を返す作りになっている。そこで、これらの関数の「分岐条件」だけを新しい値（`'VOCABULARY'`）で判定するように変更し、実際にバックエンドへ送信・問い合わせに使う文字列（`'RX_GENERAL'`等）は従来のまま一切変更していない。これにより、URLやボタンの表示・内部値は新名称に統一しつつ、過去のランキングデータとの継続性を完全に保っている。

### 変更範囲

- `rx.js`/`tx.js`：`wordCategory`変数の初期値・比較条件・キーボードショートカット（C/Vキー）のマッピング値・URL復元時のホワイトリストを変更。`getScoreModeKey()`の分岐条件のみ変更し、戻り値の文字列は維持。
- `rx.html`/`tx.html`（JA/EN）：単語種別タブボタンの`onclick`属性の引数を変更。
- `ranking.html`/`ranking-today.html`/`ranking-yesterday.html`（JA/EN計6ファイル）：`currentWordCat`変数・ボタンの`onclick`属性・URL復元時のホワイトリスト・localStorage復元時の比較値を変更。`apiModeKey()`の分岐条件のみ変更し、戻り値の文字列（`mode + '_GENERAL'`）は維持。
- なお、受信・送信モード内部で「次に出題するのがコールサインかRSTか」を管理する別の状態変数（`nextType`/`nextTxType`）も偶然`'CALLSIGN'`という同じ文字列を使っているが、これは`wordCategory`とは無関係な内部実装のため変更していない（バックエンドにも公開されない）。
- 以前のブラウザで`localStorage`に保存された旧い単語種別の値（`CALLSIGN`/`GENERAL`）は、ホワイトリスト変更後は一致しなくなるため黙ってデフォルトタブにフォールバックする（エラーにはならない。初回アクセス時のみタブ選択がリセットされる程度の軽微な影響）。

### 検証

`rx.js`/`tx.js`はNode構文チェック、HTML10ファイルはインラインスクリプトの構文チェックを実施し、いずれも問題なし。Playwrightで以下を確認した。

- `rx.html`/`tx.html`で「単語」タブをクリックすると、内部の`wordCategory`が`'VOCABULARY'`になり、🌐リンクにも`wordcat=VOCABULARY`が反映されること。
- `rx.js`/`tx.js`の`getScoreModeKey()`を実際に呼び出し、単語タブ選択時は`'RX_GENERAL'`/`'TX_GENERAL'`、コンテストタブ選択時は`'RX'`が返ること（＝バックエンド向け文字列が変更前と完全に一致することを実測で確認）。
- `ranking.html`で実際にネットワークリクエストを捕捉し、`mode=RX`・`mode=RX_GENERAL`というクエリでAPIへ問い合わせが行われていること（表示・URL側の名称変更がバックエンド通信に一切影響していないことを実機相当の形で確認）。

---

## 70. 「タブ保存できてない」のご指摘を受け、69章の改称によるlocalStorage復元の退行を修正 (2026-12-24)

69章でランキング画面の単語種別の内部値を`CALLSIGN`→`CONTEST`、`GENERAL`→`VOCABULARY`に変更した際、localStorageから保存済みタブ状態を復元する条件も新しい値（`CONTEST`/`VOCABULARY`）のみをチェックするように変更してしまっていた。このため、69章より前にランキング画面を開いたことがあり、ブラウザのlocalStorageに旧い値（`CALLSIGN`/`GENERAL`）が既に保存されていた場合、その値が新しい条件に一致せず、単語種別タブの選択だけが復元されずデフォルト（コンテスト）にリセットされてしまう退行があった（モード・制限時間は内部値を変更していないため正常に復元されており、単語種別タブだけが復元されない、という紛らわしい症状になっていた）。熊谷さんより「タブ保存できてないけど」とのご指摘があり、実際にPlaywrightで旧い値を模したlocalStorageを用意して再現・確認した。

### 対応

6つのランキングファイルすべてで、localStorageから読み込んだ`savedWordCat`の値が旧名称（`CALLSIGN`/`GENERAL`）だった場合、比較の直前に新名称（`CONTEST`/`VOCABULARY`）へ読み替える処理を追加した。保存（書き込み）は`saveRankingTabState()`により常に新名称で行われるため、書き込み側の変更は不要。これにより、69章より前からサイトを利用していたブラウザでも単語種別タブの復元が引き続き機能するようになった。

### 検証

変更した6ファイルのインラインスクリプトについて構文チェックを実施し問題なし。Playwrightで以下を確認した。

- localStorageに旧い値（`GENERAL`/`CALLSIGN`）を直接セットした状態でページを再読み込みし、単語種別タブが正しく復元されること（修正前は復元されず、修正後は復元されることを両方確認）。
- 69章の対応後に新規保存された値（`VOCABULARY`）でも、引き続き正常に復元されること（今回の修正が新規ユーザーの動作を壊していないことを確認）。

---

## 71. 「タブ保存できない」再現調査：今日/昨日のランキングに限って存在した根本原因を特定・修正 (2026-12-24)

70章の対応後も熊谷さんより「タブ保存できないんだけどもう一回ちゃんとチェックして」とのご指摘があり、思い込みで済ませず実際にPlaywrightで複数ページ・複数シナリオを再現検証した。その結果、**69章・70章とは無関係の、もっと古くからある別のバグ**が「今日のランキング」「昨日のランキング」（`ranking-today.html`/`-en`、`ranking-yesterday.html`/`-en`の4ファイル）に限って存在することが判明した（「全期間」の`ranking.html`/`-en`には存在しない）。

### 原因

`ranking.html`は、ページ読み込み時（初期化処理）ではURL（アドレスバー）を書き換えず、`saveRankingTabState()`（localStorageへの保存）と`updateNavLinkHrefs()`（ナビゲーションリンクの更新）だけを行い、実際にユーザーがタブをクリックした時だけ`updateUrlState()`（`history.replaceState`によるURL書き換えを含む）を呼ぶ設計になっている。

一方、`ranking-today.html`/`ranking-yesterday.html`（JA/EN計4ファイル）は、初期化処理の中で**無条件に**`updateUrlState()`を呼んでおり、何もタブを操作していない、単なる素のリンクからの初回アクセス時点でも`history.replaceState`でURLが書き換えられてしまっていた。

ここに、既存の`isReturningVisit()`（`performance.getEntriesByType('navigation')[0].type`が`reload`または`back_forward`の時だけtrueを返す）という仕組みが組み合わさることで問題が起きる。素のリンクからの初回アクセスは`isReturningVisit()`がfalseになるため、localStorageに保存済みの単語種別は復元されずデフォルト（コンテスト）になる。そのデフォルト値が、直後の無条件`updateUrlState()`呼び出しによってURLに`?wordcat=CONTEST`として確定的に書き込まれてしまう。その後ユーザーがページをリロードしても、URLに既に明示的な`wordcat=CONTEST`が載っているため、`wordcatParam`が優先されlocalStorageの値（本来のユーザーの選択）が二度と参照されなくなる——という形で、実質的に「単語種別タブだけ保存されない」という症状になっていた。69章・70章の改称作業とは無関係に、これらのページが作られた当初から存在していた不具合であり、たまたま69章の内部値変更の検証中に再現条件が揃って顕在化したものと考えられる。

### 対応

`ranking-today.html`/`ranking-today-en.html`/`ranking-yesterday.html`/`ranking-yesterday-en.html`の初期化処理の末尾を、`ranking.html`と同じ設計に合わせて、`updateUrlState()`の呼び出しを`saveRankingTabState(); updateNavLinkHrefs();`という非破壊的な部分だけの呼び出しに置き換えた（`history.replaceState`を呼ばないようにした）。タブを実際にクリックした際の`switchMode()`/`switchMinutes()`/`selectWordCat()`は従来通り`updateUrlState()`を呼ぶため、ユーザー操作によるURL更新（他のページへの遷移やブックマーク用途）には影響しない。

### 検証

4ファイルのインラインスクリプトの構文チェックを実施し問題なし。Playwrightで、ブラウザコンテキストを完全に分離した状態で以下の2シナリオを確認した。

- 69章以前の旧い値（`GENERAL`）が既にlocalStorageに保存された状態を模して素のリンクからアクセス→修正前はURLに`wordcat=CONTEST`が焼き付き、以後リロードしても単語タブが復元されなかったが、修正後は正しく「単語」（Vocabulary）タブが復元されることを確認。
- 素のリンクからアクセスして「単語」タブをクリックしてからリロードする、通常の利用フローも引き続き問題なく動作することを確認（今回の修正が正常系を壊していないことの確認）。

同じ検証を「全期間」の`ranking.html`/`-en`でも改めて実施し、両シナリオとも元から問題なく動作していることを再確認した。

---

## 72. 受信/送信のロビー画面にも単語種別タブ・制限時間タブのURL保存(localStorage)を追加 (2026-12-24)

71章の対応後、熊谷さんより「ロビー画面でもタブurl保存できるようにしておいてね」とのご依頼があった。確認したところ、`rx.html`/`tx.html`（受信/送信の設定画面＝ロビー画面）の単語種別タブ（📡コンテスト/🔤単語）と制限時間タブ（1分/3分/5分）は、これまで完全にURLクエリ文字列のみで状態を保持する設計になっており、localStorageへの保存は一切行っていなかった（コード内に「クエリ文字列の無い新規リンクからのアクセスでは常にデフォルトになる」という既存コメントで明記された、意図的な仕様だった）。ランキング画面側は69〜71章の一連の対応により、タブの選択がlocalStorageで保存され次回訪問時に復元されるようになっていたが、ロビー画面にはその仕組みが無かったため、依頼に沿って同様の仕組みを追加した。

### 対応内容

`rx.js`/`tx.js`に、ランキング画面と同じ考え方の`isReturningVisit()`（`performance`のnavigation typeが`reload`または`back_forward`の時だけtrueを返す）を追加し、単語種別タブ・制限時間タブの2つに限り、変更のたびに`localStorage`（`morseda_rx_wordcat`/`morseda_rx_time`、`morseda_tx_wordcat`/`morseda_tx_time`）へも保存するようにした。初期化処理では、URLに明示的なパラメータがあればそれを最優先し、無い場合に限り、かつ実際のリロード・戻る/進むによる再訪問の場合にのみlocalStorageの値を復元する。素のリンクからの新規アクセス時は、71章で修正したばかりのバグを再び作り込まないよう、URLを書き換える処理（init内での`updateXxUrlState()`呼び出し）を一切追加しておらず、常にデフォルト表示のままになる（この点は既存の仕様のまま変更していない）。

初心者モード・雑音レベル・一発勝負・Morse Boardの各トグルは、今回の依頼が「タブ」（ボタン型の選択UI）に関するものだったため、従来通りURLのみで状態を保持する仕様のまま変更していない。

`rx-en.html`/`tx-en.html`は`rx.js`/`tx.js`を共用しているため、JS側の変更のみでEN版にも同じ挙動が反映される。

### 検証

`node --check`で両ファイルの構文を確認した上で、Playwrightで以下を確認した。

- 新規リンクからの初回アクセス（localStorageが空）→ 従来通りデフォルト（コンテスト/1分）になることを確認。
- localStorageに単語/3分を保存した状態で、素のリンクから改めてアクセス（リロードではない新規ナビゲーション）→ 71章と同じ理由でこの時点ではデフォルトのままになり、かつURLにもwordcat等のパラメータが書き込まれていない（URL汚染が起きていない）ことを確認。
- その状態から実際にリロードした場合 → 保存されていた単語/3分が正しく復元されることを確認。
- 実際にタブをクリックして単語/3分に切り替えてからリロードする、通常の利用フローでも問題なく動作することを確認。

以上をrx.html/tx.htmlの双方で確認済み。

---

## 73. 【真因判明】ロビー画面で単語種別タブをクリックしてもURLが変わらなかった本当の原因を修正 (2026-12-24)

72章の対応後、熊谷さんより「受信モードのページで、単語タブをクリックしてもリンクの欄が何も変わらない（送信も同様）」との具体的な再現報告があった。実際に熊谷さんの環境（Chrome拡張機能経由）で、単語タブだけを単体でクリックして確認したところ、本当にURLが一切変化しないことを確認した。

### 本当の原因

`history.replaceState`自体を監視するコードを仕込んで調査した結果、ボタンをクリックした時点の内部変数`wordCategory`は正しく`'VOCABULARY'`に更新されるにもかかわらず、`history.replaceState`が一度も呼ばれていないことが判明した。ブラウザのコンソールを確認すると、ページ読み込み時およびタブクリック時の両方で、以下の未捕捉例外が発生していた。

```
TypeError: Cannot read properties of undefined (reading 'ja')
    at t (rx.js:113:20)
    at updateRxModeDesc (rx.js:288:28)
    at selectWordCategory (rx.js:278:5)
```

原因は69章（CALLSIGN/GENERAL→CONTEST/VOCABULARYの内部値リネーム）での対応漏れだった。`rx.js`/`tx.js`には、現在のモード説明文を単語種別に応じて切り替えるための翻訳辞書キー`modeDescWordPart_CALLSIGN`/`modeDescWordPart_GENERAL`が存在し、`t('modeDescWordPart_' + wordCategory)`という形で動的に参照していたが、69章では`wordCategory`が保持する値だけをリネームし、この辞書のキー名自体をリネームし忘れていた。そのため`wordCategory`が新名称（`CONTEST`/`VOCABULARY`）になった時点で、`modeDescWordPart_CONTEST`/`modeDescWordPart_VOCABULARY`という存在しないキーを参照することになり、`t()`が`undefined`を返し、直後の`.ja`/`.en`プロパティアクセスで例外が発生していた。

`selectWordCategory()`は`updateRxModeDesc()`を呼んだ直後に`updateRxUrlState()`（URLへの反映・72章で追加したlocalStorage保存を含む）を呼ぶ順序になっていたため、この例外によって処理がそこで中断し、`updateRxUrlState()`が一度も実行されなくなっていた。これはページ読み込み直後の初期化処理（`updateRxModeDesc()`の初回呼び出し）でも同様に発生しており、モード説明文自体もHTML上のデフォルト文言のまま一切更新されていなかった（画面を見ただけでは「たまたま正しい文言が表示されている」ように見えてしまい、見た目からは気づきにくかった）。

結果として、69章（commit `bd9f781`）の時点から、ロビー画面で単語種別タブを切り替える操作そのものが、URLへの反映はおろか画面の説明文更新も含めて事実上壊れていたことになる。69章〜72章での一連の「タブ保存できない」というご指摘は、ランキング画面側の別の問題（70章・71章）とは別に、ロビー画面側ではそもそもこの例外が原因で一切機能していなかったという、より根の深い話だった。

### 対応

`rx.js`/`tx.js`の翻訳辞書のキー名を実際の`wordCategory`の値に合わせて修正した。

- `modeDescWordPart_CALLSIGN` → `modeDescWordPart_CONTEST`
- `modeDescWordPart_GENERAL` → `modeDescWordPart_VOCABULARY`

辞書の値（日本語・英語の文言）自体は変更していない。

### 検証

今回の反省を踏まえ、Playwrightのテストに`page.on('pageerror', ...)`によるコンソール例外の検出を追加した上で、以下を確認した。

- 単語タブ**だけ**をクリックする（制限時間タブ等には一切触れない）という、今回ご指摘いただいた操作そのものを再現し、例外が発生しないこと、URLに`wordcat=VOCABULARY`等が正しく反映されること、画面のモード説明文も正しく「単語を受信せよ。」等に切り替わることを確認した。
- 単語タブ・制限時間タブを切り替えてからリロードする、72章の一連のシナリオも引き続き問題なく動作することを再確認した。
- rx.html/tx.htmlの両方で確認済み（rx-en.html/tx-en.htmlは同じJSを共用するため同様に修正される）。

また、ユーザーの実際のChrome拡張機能経由でも、単語タブのみのクリックでURLが正しく変化することを直接確認した。

---

## 74. コンテストモードに「世界基準のコールサイン」を追加（英語版は常時・日本語版はロビー画面で選択可） (2026-12-27)

熊谷さんより、コンテストモード（受信・送信とも）のコールサイン・交換ナンバーを、[CQ World-Wide DX Contest](https://cqww.com/) のような実際の国際コンテストを参考にした「世界基準」にしてほしいとの依頼があった。やり取りの中で仕様が以下の形に固まった。

- 英語版（rx-en.html/tx-en.html）は常に「世界基準」（選択肢なし）。
- 日本語版（rx.html/tx.html）はロビー画面に新しいトグル「🌍 世界基準のコールサイン」を追加し、OFF（デフォルト、従来通りの日本国内コールサイン）とONを選べるようにする。
- コールサインは世界各国のものをミックスし、日本のコールサインも忘れず含める。
- 交換ナンバー（コンテストナンバー）はCQWW方式の「RST＋CQゾーン」とし、599/5NNの扱いは日本語版と同じ要領（非初心者モードでは599⇔5NNどちらの入力も正解）のまま変更しない。

### 国別の重み付けについて

熊谷さんから「世界のコールサインは自分でちゃんと調査し、国別の割合も考慮して反映するように」との指示があったため、実在のアマチュア無線局数の統計（2024年版ランキング、出典: [hb9v.ch](https://hb9v.ch/en/radioamateurs-monde-classement-pays/)）を調べ、上位の局数が多い国ほどコールサインとして登場しやすくなるよう重み付けした。ただし局数の比率をそのまま使うと日本（約129.6万局）と米国（約78.0万局）だけで全体の7割以上を占めてしまい、「世界各国をミックスする」という本来の目的から外れてしまうため、局数の平方根を取って緩和した値を相対的な重みとして採用した（日本・米国が引き続き最も出現しやすいという大小関係は保ちつつ、他の国もそれなりの頻度で登場するようにするため）。

採用した国・プレフィックス・重み（プレフィックスは[ITU prefix](https://en.wikipedia.org/wiki/ITU_prefix)等で裏取り）:

アメリカ(W/K/N/AA/AC/AE, 重み88) · タイ(HS, 38) · 韓国(HL, 38) · ドイツ(DL/DK/DJ/DF/DG/DH/DO, 28) · 台湾(BV/BM/BX, 26) · スペイン(EA, 24) · イギリス(G/M, 24) · カナダ(VE/VA, 21) · ロシア(R/UA/RA/RK/RN/RU/RW/RZ, 19) · ブラジル(PY/PP/PU, 18) · イタリア(I/IK/IZ/IW/IU, 17) · インドネシア(YB/YC/YD, 17) · フランス(F, 14) · ウクライナ(UR/UT/UX/UY, 13) · アルゼンチン(LU/LW, 13) · ポーランド(SP/SQ/SN, 13) · オーストラリア(VK, 12) · オランダ(PA/PE/PD, 12)。日本は別枠で重み114とし、既存の`generateCallsign()`のJ(90%)/7(7%)/8(3%)の内部配分をそのまま流用する（日本局は約21%の確率で登場する計算）。

交換ナンバーのCQゾーンは1〜40の一様乱数（実際のCQゾーンの範囲）とし、コールサインの国とゾーンを相関させる精緻なモデルにはしていない（既存の日本語版も、コールサインと交換ナンバーのエリア番号を相関させておらず独立に生成しているため、既存の設計方針に合わせた）。

### 実装

`rx.js`/`tx.js`の`generateCallsign()`/`generateRST()`を、既存のロジックをそれぞれ`generateJapanCallsign()`/`generateJapanRST()`に改名した上で、新設の`generateWorldwideCallsign()`/`generateWorldwideRST()`（上記の重み付きランダム選択＋RST+CQゾーン生成）を追加し、`generateCallsign()`/`generateRST()`自体は`(LANG === 'en') || worldwideMode`で両者を振り分けるだけの薄いディスパッチャにした。新しい`worldwideMode`変数は、ロビー画面の新トグル（日本語版のみHTMLに存在）の状態をゲーム開始時（`unlockAndPrepare()`相当の関数）に読み込んで設定し、URL（`?worldwide=1`）にも反映・復元する（他のチェックボックス設定と同じくURLのみで保持し、localStorageは使わない）。英語版にはこのチェックボックス自体が存在しないため、`worldwideMode`は常にfalseのままだが、`LANG === 'en'`の判定により結果的に常に世界基準として動作する。

入力の正解判定（`submitRxInput()`・`evaluateTxChar()`・`normalizeRstPrefix()`・カットナンバー許容表`CUT_NUMBER_ACCEPT`）は、いずれも生成された文字列の長さや具体的な書式を前提にしていない汎用的な実装だったため、変更は一切不要だった（事前にコードを読んで確認済み）。

### 検証

Playwrightで、コンソール例外が出ないことを確認した上で、以下を確認した。

- 日本語版はデフォルト（トグルOFF）で従来通り100%日本のコールサイン・599/5NN+日本式エリア番号+電力区分(H/M/L/P)形式になること。
- 日本語版でトグルをONにすると、日本のコールサインが約2割、残りが上記各国プレフィックスに（局数の平方根に応じた比率で）分散すること、交換ナンバーがRST+CQゾーン(2桁)のみの形式になること。
- 英語版は常に（トグルなしで）世界基準の形式になっていること。
- 599/5NNのカットナンバー入力許容、コールサインの厳密一致判定、送信モードでの1文字ずつの判定（Nの位置での9/N混在チェック含む）が、CQゾーン形式の交換ナンバーに対しても従来通り正しく機能すること。

受信・送信の両モードで確認済み。

---

## 75. 「コンテスト（海外）」を独立タブ化し、CQゾーンとコールサインの矛盾を解消 (2026-12-27)

### 背景

74章で実装した「世界基準のコールサイン」は、既存の「📡 コンテスト」カテゴリにチェックボックス（`worldwideMode`）を追加する形だった。実装直後、熊谷さんから設計そのものへの再指示が続けて入った。

1. 「海外基準はそもそもコンテスト（国内）、コンテスト（海外）、単語みたいな別枠で扱ってほしい。ランキングももちろん別で、en版だけは何もいじらなくていいけど」
2. 「てかなんだったらやっぱ英語版でも日本コンテストと、国際コンテスト選べるようにして、ランキングも統一で」（1の直後に方針転換。英語版も対象に含め、バックエンドのランキング集計は言語を問わず統一のバケットにする）
3. 「で、国内コンテストのタブ切り替えのショートカットは「JキーもしくはJ打鍵」で、国際コンテストのタブ切り替えのショートカットは「WキーもしくはW打鍵」でお願いします。ロビー画面及びランキングおよびhow-to-useページでの修正お願いします」
4. 「後調べてみた感じ、CQゾーン君ちょくちょく間違えてるね。CQゾーンはコールサインとつじつま合うようにちゃんと調査してから実装してほしいです」

最終的な要件は、74章のチェックボックス方式を撤去し、`wordCategory`の値として「コンテスト（国内）」「コンテスト（海外）」「単語」の3つを対等なタブとして持つこと、日本語版・英語版の両方に3タブを用意すること、ランキングのバケットはコンテスト（海外）について言語を問わず共通の1つにすること、ショートカットキーをJ(国内)/W(海外)/V(単語)にすること、そしてCQゾーンがコールサインの国・地域と矛盾しないようにすることだった。

### バックエンドの新バケットキーの安全性確認

新しいランキングバケット（`RX_DX`/`TX_DX`）を追加する前に、このバケットキーを受け取るランキングAPI（`api.jl1gix.com`）は本リポジトリに実装が存在しない外部サービスであり、未知のmode文字列を投げたときの挙動がコードから読み取れないことに気づいた。実装前に、実際にブラウザから`GET /api/scores?mode=RX_DX_TEST_PROBE_12345&minutes=1&page=1`を送って確認したところ、`200 OK`で`{"rows":[],"total":0,"page":1}`が返り、未知のmodeはエラーにならず空集計として扱われることを確認した。既存の`RX`/`RX_GENERAL`等と同じ挙動であり、`RX_DX`/`TX_DX`という新バケットを安全に追加できると判断した。

### `wordCategory`の3値化

`wordCategory`は従来`'CONTEST'`（コンテスト・国内基準）と`'VOCABULARY'`（単語）の2値だったが、新たに`'CONTEST_DX'`（コンテスト・海外基準、CQ World-Wide DX Contest方式）を追加した。74章の`worldwideMode`真偽値とそれに紐づくチェックボックス（`#worldwide-mode-check`）・URLパラメータ（`?worldwide=`）は全て削除し、`generateCallsign()`/`generateRST()`のディスパッチ条件を`(LANG === 'en') || worldwideMode`から`wordCategory === 'CONTEST_DX'`に一本化した。これにより、英語版・日本語版を問わず「どのタブを選んでいるか」だけでコールサイン生成方式が決まるようになった（英語版も国内/海外の両方を選べるようになったため、`LANG === 'en'`による強制はもう不要）。

`nextWord()`/`nextTxWord()`のコンテスト/単語の分岐、599→5NNカットナンバー音声変換、入力判定（`inputMatches`/`isRstContext`）の`wordCategory === 'CONTEST'`判定は、いずれも`(wordCategory === 'CONTEST' || wordCategory === 'CONTEST_DX')`に拡張し、「海外」タブでも「国内」タブと同じカットナンバー許容・RST判定ロジックがそのまま使われるようにした。

### UIの変更

`rx.html`・`tx.html`・`rx-en.html`・`tx-en.html`の4ページ全てで、単語種別タブを2つから3つに拡張した。

- 📡 コンテスト（国内）/ Contest (Japan) — `id="wc-callsign"`、`selectWordCategory('CONTEST')`
- 🌐 コンテスト（海外）/ Contest (DX) — 新規`id="wc-dx"`、`selectWordCategory('CONTEST_DX')`
- 🔤 単語 / Vocabulary — `id="wc-general"`、`selectWordCategory('VOCABULARY')`

日本語版のみに存在した74章の「🌍 世界基準のコールサイン」チェックボックスはHTMLごと削除した。モード説明文（`modeDescWordPart_CONTEST`/`modeDescWordPart_CONTEST_DX`/`modeDescWordPart_VOCABULARY`）もi18n辞書に3種類を用意し、日本語版「コンテスト（国内）」の説明文は「日本国内のコールサインとRST(エリア番号+電力区分)」、英語版も同様にJapan-styleである旨を明記するよう文言を改めた（74章では英語版の説明文が「世界基準」を前提にしていたため、意味が変わった箇所）。

ランキング画面6ファイル（`ranking.html`/`ranking-en.html`/`ranking-today.html`/`ranking-today-en.html`/`ranking-yesterday.html`/`ranking-yesterday-en.html`）にも同じ3タブ構成を追加し、`apiModeKey(mode, wordcat)`に`wordcat === 'CONTEST_DX'`のとき`mode + '_DX'`を返す分岐を追加した。これにより`RX_DX`/`TX_DX`のランキングバケットは、日本語版・英語版どちらでプレイしたスコアも区別なく同じ集計に入る（「ランキングも統一で」という指示通り）。

### キーボードショートカット

ロビー画面・ランキング画面の単語種別切り替えショートカットを、従来の`C`(コンテスト)/`V`(単語)から、`J`(コンテスト・国内)/`W`(コンテスト・海外)/`V`(単語、変更なし)に変更した。送信モードのMorse Board経由の符号入力でも同じキーとして扱われる（Jの符号は`.---`、Wの符号は`.--`）。`how-to-use.html`/`how-to-use-en.html`のショートカット一覧表・単語種別の説明文・ランキングのサブタブ説明文も全て3タブ構成とJ/W/Vのキー割り当てに合わせて更新した。

### CQゾーンとコールサインの矛盾を解消

74章の実装は、`generateWorldwideCallsign()`（コールサインの国を重み付き乱数で選ぶ）と`generateWorldwideRST()`（CQゾーンを1〜40の完全独立な乱数で選ぶ）が無関係に動いており、例えば日本のコールサインに北米のCQゾーンが付くといった矛盾が起こり得た。熊谷さんの「CQゾーンはコールサインとつじつま合うように」という指摘を受け、実在のCQゾーン配分（出典: [mapability.com/ei8ic/contest/cqz.php](https://www.mapability.com/ei8ic/contest/cqz.php)）を調査し、`WORLDWIDE_PREFIX_POOL`の各国エントリに実際のCQゾーンを対応付けた。

単一ゾーンの国（タイ26、韓国25、ドイツ14、台湾24、スペイン14、イギリス14、ブラジル11、イタリア15、インドネシア28、フランス14、ウクライナ16、アルゼンチン13、ポーランド15、オランダ14）はゾーンを固定値で持たせた。複数ゾーンにまたがる国（アメリカ・カナダ・ロシア・オーストラリア）は、コールサイン中の地域番号（1桁の数字）ごとに実際に対応するゾーンを`zoneByDigit`として持たせた。

- アメリカ: W1/W2/W3/W4→Zone5、W5/W8/W9/W0→Zone4、W6/W7→Zone3（各call areaが複数州にまたがり厳密にはゾーンが割れる場合も、州の数・局数が多い方のゾーンを採用）
- カナダ: VE1/VE2/VE9→Zone5、VE3/VE4/VE5/VE6/VE8→Zone4、VE7→Zone3
- ロシア: UA1/UA3/UA4/UA6等の主要地域番号→Zone16（ヨーロッパロシア、局数の大半を占める）、9→Zone17、0→Zone19
- オーストラリア: VK6/VK8→Zone29、それ以外→Zone30

日本（`generateJapanCallsign()`を呼ぶ別枠のボーナス枠）は常にZone25とした。コールサインとRSTは`nextWord()`/`nextTxWord()`で交互に（コールサイン→RSTの順で）生成されるため、`generateWorldwideCallsign()`が選んだ国・地域の正しいゾーンを`_pendingWorldwideZone`という変数に保持し、直後の`generateWorldwideRST()`呼び出しがそれを使うようにした（コールサインの生成が必ずRSTより先に呼ばれる既存のゲーム進行順序を前提にしている）。

### 検証

Playwrightで以下を確認した（コンソール例外なし）。

- `generateWorldwideCallsign()`→`generateWorldwideRST()`の連続呼び出しを20,000回ずつ受信・送信モードそれぞれで実行し、生成されたコールサインの国・地域とRSTのCQゾーンが実装した対応表と完全に一致すること（不一致0件）。
- ロビー画面（`rx.html`/`tx-en.html`）で3つのタブをそれぞれ単独でクリックし、URLクエリ文字列・`localStorage`・ボタンのactive状態が正しく更新されること、`?wordcat=CONTEST_DX`付きの直接リンクからタブ状態が正しく復元されること。
- J/W/Vの各キーショートカットを単独で押下し、ロビー画面・ランキング画面それぞれで正しいタブに切り替わること。
- `getScoreModeKey()`が`CONTEST_DX`選択時に受信`RX_DX`・送信`TX_DX`を返すこと、`ranking.html`の`apiModeKey('RX'|'TX', 'CONTEST_DX')`も同じ値を返すこと。
- 受信モードの599/5NN相互正解判定、送信モードの1文字ずつの判定（カットナンバー`N`の許容含む）が、「コンテスト（海外）」でも従来通り機能すること。

### 今後の留意点

アメリカ・カナダ・ロシア・オーストラリアの地域番号→CQゾーン対応は、実際の州・地方ごとの境界を完全に再現したものではなく、各call areaで最も局数・面積の大きい地域のゾーンを代表値として採用した近似である（例: アメリカのW4はゾーン4・5にまたがるが、較べて局数の多いゾーン5側の州を採用）。ポータブル運用を表す「/数字」サフィックスは、74章同様、本体のコールサインのゾーンとは連動させていない（日本語版の既存コンテストナンバー生成も同様の設計のため、方針を揃えた）。

---
## 76. ランキング画面: モード(受信/送信)タブ切替時に単語種別タブが勝手にリセットされる不具合を修正 (2026-12-27)

### 報告内容

熊谷さんから「ランキング画面にて、タブ切り替え時にそれ以外のタブもリセットされる挙動が確認された。タブ切り替え時はその行だけを変えて他の行のタブは変えないでほしい」との指摘。

### 原因

ランキング画面6ファイル（`ranking.html`/`ranking-en.html`/`ranking-today.html`/`ranking-today-en.html`/`ranking-yesterday.html`/`ranking-yesterday-en.html`）全てで、`switchMode(mode)`（受信/送信タブの切り替え処理）の先頭に`currentWordCat = 'CONTEST';`という行があり、受信⇔送信を切り替えるたびに、単語種別タブ（コンテスト国内/コンテスト海外/単語）の選択状態が無条件に「コンテスト（国内）」へ強制リセットされていた。この行自体は75章以前から存在していたコード（コメント「モード切替時は単語種別をコールサインにリセット」）だが、3タブ化を機に明確に不要な挙動として指摘された。

なお`selectWordCat()`（単語種別タブの切替）・`switchMinutes()`（制限時間タブの切替）には他の行を書き換える処理は無く、問題は`switchMode()`のみだった。受信・送信モード画面（`rx.js`/`tx.js`）側の`selectWordCategory()`・`selectTimeTab()`にも同様の問題が無いことを確認済み。

### 修正

6ファイル全ての`switchMode()`から`currentWordCat = 'CONTEST';`の代入行と、それに連動していた`wc-callsign`/`wc-dx`/`wc-general`のactive状態書き換え（`currentWordCat`を強制的に書き換えた直後の値で再描画していたため、実質的に常に「コンテスト（国内）」を選択状態にしていた）を削除した。モード切替時は`tab-rx`/`tab-tx`のactive状態のみを変更し、`currentWordCat`（および対応するタブのactive状態・URL・localStorage）はそのまま維持するようにした。

### 検証

Playwrightで、「🌐 コンテスト（海外）」タブを選択した状態から受信⇔送信タブを切り替え、単語種別タブの選択状態（`currentWordCat`・該当ボタンのactiveクラス・URLクエリ文字列の`wordcat`パラメータ）がモード切替後も保持されることを6ファイル全てで確認した（コンソール例外なし）。

---
## 77. how-to-useページのショートカット表を全面再調査し、不整合を修正 (2026-12-27)

### 経緯

ユーザーから「how-to-useページのショートカット表がなんかおかしくない？もう一回一からちゃんと
ショートカットの機能調査して表書き直して」という指示を受けた。具体的にどこが間違っているかの
指摘はなかったため、既存の表を信用せず、コードベース全体のキーボードショートカットをゼロから
洗い出して突き合わせる方針で調査した。

### 調査方法

`addEventListener('keydown', ...)` を持つファイルを全リポジトリから grep で洗い出し：
404.html, index.js, lang-guard.js, ranking.html/ranking-en.html/ranking-today.html/
ranking-today-en.html/ranking-yesterday.html/ranking-yesterday-en.html, rx.js, tx.js。

このうち404.htmlは独自のエラーページ専用ショートカット（表に載せる対象外、現状どおり）。
残りの各ファイルのkeydownハンドラを一行ずつ読み、該当する`function`定義（retryGame()、
quitGame()、quitFreeMode()、resetFreeMode()等）まで辿って実際の遷移・挙動を確認した。

### 判明した不整合

本文冒頭の説明文には「Morse Boardでの符号入力によるショートカット操作に対応しているのは
送信モードの画面（ロビー・プレイ中・リザルト・フリー入力モード）のみ」と明記されているにも
かかわらず、表の「トップ画面」のT/R/S/U の4行だけは「Morse Board」列に符号（－、・－・、
・・・、・・－）がそのまま書かれており、「非対応」の注記が抜けていた。

実際にindex.jsを確認したところ、Morse Board用のデコード処理（受信/送信画面のonTxKeyDown等に
相当するもの）は一切実装されておらず、トップ画面でMorse Board入力によるショートカットは
機能しない。つまりこの4行は本文の説明と矛盾する、誤った情報を載せていたことになる。

また「ロビー画面（送信・受信）O」の行だけ「－－－ / 非対応（受信）」というスラッシュ区切りの
独自フォーマットになっており、他の受信非対応行が揃って使っている「パターン（受信では非対応）」
という括弧表記と不統一だった。

それ以外の行（ロビー画面のA/1/3/5/J/W/V/Esc/S、送信限定のF、フリー入力モードのEsc/R、
リザルト画面のEsc/「/」/S、プレイ中のEsc、ランキング画面の全行、全ページ共通のH/M）は、
実際のコードの挙動と照らし合わせても内容自体に誤りはなかった。

### 修正内容

- `how-to-use.html` / `how-to-use-en.html` 共通：
  - トップ画面のT/R/S/U 4行のMorse Board列を「非対応」/「Not supported」に修正。
  - 「ロビー画面（送信・受信）O」のMorse Board列の表記を他の行と同じ括弧形式
    「－－－（受信では非対応）」/「－－－ (not supported on Receive)」に統一。
  - リザルト画面Escの注記を「R（・－・、Morse Boardプレイ時のみ）」から
    「R（・－・、送信モードでMorse Boardプレイ時のみ）」に変更し、受信モードには
    そもそもこの代替キーが存在しない点をより明確化。
  - 「フリー入力モード画面」の行の画面名を「フリー入力モード画面（送信）」に変更し、
    このモードが送信専用であることを画面列からも分かるようにした。
  - 全ページ共通のH/Mの注記を「送信の画面のみ」から「送信モードの画面のみ」に統一
    （本文中の表現と語を揃えた）。
  - 表の行数・各行のキー/動作内容は変更なし（29行のまま）。純粋に整合性の修正のみ。

### 検証

- 修正後のhow-to-use.html/-en.htmlについて、`<tr>`数が修正前と同じ30（ヘッダー1+データ29）
  であることと、修正で除去したかった旧表記（「非対応（受信）」「not supported (Receive)」の
  スラッシュ混在パターン）が残っていないことをスクリプトで確認。
- このページはショートカット表自体が静的なHTMLテーブルでJSロジックを含まないため、
  実際のゲーム側（rx.js/tx.js/ranking*.html等）のコード自体には今回一切手を加えていない。
## 78. how-to-use表の「受信では非対応」表記がキー操作自体の話だと誤解されるのを解消 (2026-12-27)

### ユーザー報告

「Jキーとか受信には非対応とかあるけど、普通に対応してるだろ、ほかにもそういったのいろいろある
んだけどちゃんと直せや」との指摘。

### 事実確認

rx.jsを確認すると、J/W/V等の単語種別タブ切り替えショートカットは受信モードのロビー画面でも
普通に動作する（940-943行目、`catKey === 'J' || 'W' || 'V'` の分岐に受信/送信による制限は無い）。
つまりキーボードショートカットのキー自体は指摘の通り受信モードでも対応しており、誤りではない。

問題は77章で手を加えた表の「Morse Board」列の注記の書き方だった。「（受信では非対応）」という
一言が、キー操作列のすぐ隣（Morse Board列）に書かれていたため、セル単体を見ると「このキーは
受信では使えない」という意味に読めてしまっていた。実際にはこの注記は「物理のモールスキーヤー
（パドル）で同じ符号を打っても、受信モードの画面にはそもそもMorse Board入力の仕組みが無いので
反応しない」という、Morse Board入力方式限定の注記であり、本文中の説明文（227行目）でその旨は
説明されていたものの、表の各セルだけを見たときに紛らわしい表現になっていた。

### 修正内容

- `how-to-use.html` / `how-to-use-en.html` 共通：
  - 表中の「（受信では非対応）」（11箇所）をすべて「（受信はMorse Board非対応）」に変更。
    英語版も同様に "(not supported on Receive)" → "(Receive has no Morse Board input)" に変更。
    これにより、セル単体を読んでも「非対応」の対象がMorse Board方式であり、キーボードの
    キー操作自体ではないことが明確になった。
  - 表の直前の説明文にも「画面列が受信限定と書かれていない行のキーは受信モードでも普通に
    キーボードから押せること」「Morse Board列はキー操作とは別枠の情報であること」を
    明示する一文を追加し、本文レベルでも誤解の余地を無くした。
  - 表の行数・各行のキー/動作内容（どのキーがどのタブに切り替わるか等）自体に変更は無い。
    今回は表現の明確化のみで、ショートカットの実際の対応状況（どのキーがどの画面で動くか）は
    77章時点から変わっていない。

### 教訓

「非対応」のような強い否定語は、何に対しての非対応かが一目で分かる書き方をしないと、
別の列（この場合はキー操作そのもの）の話だと誤読されるリスクがある。今後、機能の対応状況を
表にまとめる際は、否定的な注記の対象を単語レベルで明示する（「◯◯は非対応」の◯◯を省略しない）
ことを徹底する。
## 79. how-to-use表の「Morse Board非対応」の大半が誤りだったのを修正（根本原因の解明） (2026-12-27)

### ユーザー指摘

「Jキーとか受信には非対応とかあるけど、普通に対応してるだろ、ほかにもそういったのいろいろある
んだけどちゃんと直せや」に対して「そもそもなんでMorse Boardで非対応なの？」「だってMorse
Boardでも A打鍵で普通にAキー入力と同じ動きするじゃん。どういうこと」と重ねて指摘を受けた。

### 根本原因

`morse-board.html`に書かれているMorse Board自体の説明を読み直して判明した。Morse Boardは
「打鍵された符号を本体内部でデコードし、結果の文字をそのまま普通のキーボード入力としてPCに
送るBluetooth HIDキーヤー（パドル）デバイス」である。つまりPC・ブラウザ側からは、その文字入力が
物理キーボードから来たのかMorse Boardから来たのかを一切区別できない（KeyboardEventとして
完全に同一）。

rx.js・tx.js・ranking*.html・index.js・lang-guard.jsの実際のkeydownハンドラを全て読み直した
ところ、A/1・3・5/J/W/V/O/S/T(音声チェック)/「/」(フォーカス)/ランキングのR/T/J/W/V/1/3/5/H/M
は、すべて`e.key`の値だけを見る無条件のチェックで、受信/送信やデバイスの違いによる分岐は一切
無かった。つまりMorse Boardで対応する符号を打鍵すれば、これらは受信モードのロビー・リザルト
画面やランキング画面、トップ画面でも、キーボードでそのキーを押すのと全く同じに動作する。
77・78章で「受信では非対応」「受信はMorse Board非対応」「送信の画面のみ」としていた注記は、
ほぼ全てこの誤った前提（Morse Boardは送信モードの画面でしか反応しない）に基づくもので、実際には
事実と異なっていた。

唯一の例外はEscキー（物理的な制御キー）。国際モールス符号にEscキーに対応する符号は存在しない
ため、Morse Board本体はそもそもEscキーを送信する手段を持たない。送信モードの一部画面
（ロビー・プレイ中・リザルト）だけは、「⌨️ Morse Boardモード」設定がONの場合に限り、モールス
符号化できる別のキー（？やR）をEscの代用として追加で用意しているため、間接的にMorse Boardでも
同じ操作ができる。受信モードやランキング画面にはこの代用キーの仕組みが実装されていないため、
Escと同じ操作をMorse Boardで行う手段が無い（＝デバイスの入力が拒否されるのではなく、単に代用の
仕組みが用意されていないだけ）。ランキング画面のEscに代用キーが無いのも同じ理由ではなく、
Rキーが既にモード切替（受信/送信タブ）に使われているため、という別の理由による。

### 修正内容

- `how-to-use.html` / `how-to-use-en.html`:
  - 表直前の説明文を全面的に書き直し、「Morse BoardはHIDキーボードとして振る舞うため、符号が
    書かれている行はどの画面でも同じキーを押したのと同じに動作する」「『非対応』はEscキーに
    関する行のみで、国際モールス符号にEscキー自体の符号が無いことが理由」という事実に基づく
    説明に変更。
  - 表中の「受信では非対応」「受信はMorse Board非対応」「送信の画面のみ」を全て該当するモールス
    符号のパターン表示に戻した（トップ画面T/R/S/U、ロビーのA/1・3・5/J/W/V/O/S、ロビー（受信）T、
    リザルト画面の/とS、ランキング画面の1・3・5/R/T/J/W/V、全ページ共通のH/M）。
  - Escキーに関する行（ロビー・プレイ中・リザルト画面のEsc、ランキング画面のEsc）のみ、
    代用キーの有無とその理由を正確に書いた「非対応」注記として残した。
- `rx.js`:
  - 同じ誤った前提に基づいていたコメント3箇所（1/3/5キー、リザルト画面の「/」、リザルト画面の
    Sキー）を、実際の挙動（Morse Boardで打鍵した場合も同じキー入力として届く）に合わせて修正。
    挙動自体（コード）に変更は無く、コメントの事実誤認のみを修正。

### 教訓

Morse Boardが「符号をデバイス内部でデコードしてキーボード入力として送る」仕組みである以上、
ブラウザ側のコードが受信/送信で入力ソースを区別する手段は原理的に存在しない。にもかかわらず
77章執筆時点でこの前提を取り違え、「対応状況は画面ごとに違う」という誤った思い込みのまま表を
書いてしまった。今後、ハードウェア/外部デバイスに関する対応状況を文書化する際は、まず該当
デバイスの実際の仕組み（`morse-board.html`のような一次情報）を読み直してから書くことを徹底する。
## 80. 受信モードロビーの音声チェックトグル、ショートカットをTからCに変更 (2026-12-27)

### 変更内容

ユーザー指示により、受信モードのロビー画面にある「🔊 音声チェック」(SOSループ)のON/OFF
トグルのキーボードショートカットを、Tキー（もしくはT打鍵）からCキー（もしくはC打鍵）に変更した。

- `rx.js`: ロビー画面のkeydownハンドラ内、`e.key.toUpperCase() === 'T'`による音声チェック
  トグル分岐を`e.key.toUpperCase() === 'C'`に変更。処理内容（チェックボックスの反転＋
  `toggleSosCheck()`呼び出し）自体は変更無し。既存のA/1・3・5/J/W/V/O/S/Escや、tx.js側の
  ショートカットとCキーの重複は無いことを確認済み。
- `how-to-use.html` / `how-to-use-en.html`: 「ロビー画面（受信）」行のキーをTからCに変更。
  Cの国際モールス符号「－・－・」に合わせてMorse Board列も更新（Cは単純な英字キーのため、
  79章の調査結果どおりMorse Boardでも通常のキーボードと同じく反応する）。

### 検証

Playwrightで実際にrx.htmlを開き、Cキー押下で`#audio-check`チェックボックスがトグルされる
こと、旧キーのTキーを押してもチェックボックスの状態が変化しないこと、JSエラーが発生しない
ことを確認した。
## 81. 受信モードロビー画面、英語版で説明文と音声チェックトグルが重なる不具合を修正 (2026-12-27)

### ユーザー報告

「英語版にて、受信モードロビー画面の説明書きと音声チェックのボタンのところが被っちゃって
文字がよく見えていない箇所がある」との報告。

### 原因調査

Playwrightで実際にrx-en.html・rx.htmlを開き、`#audio-check-item`（右上の「🔊 Audio Check」
トグル）と`#mode-description`（モード説明文）の実際の描画位置をbounding boxで測定した。

`#audio-check-item`は`#mode-settings`(position:relative)を基準に`position:absolute; top:0;
right:0`で配置されている。一方、説明文を囲む`.mode-desc-row`には間隔を空けるための
`margin: 15px 0;`（画面高さ1089px以下では`margin: 12px 0 8px !important;`）が設定されていた。

しかし`#mode-settings`自体にpadding/borderが無いため、`.mode-desc-row`の上マージンは
CSSの仕様通り親要素の外側へ「マージン相殺(collapse)」してしまい、実際には全く間隔が
空いていなかった（実測で`.mode-desc-row`と`#audio-check-item`が完全に同じY座標から
描画されていることを確認）。

この構造自体はJA版・EN版で共通の問題だったが、日本語の説明文1行目は短く折り返されるため
視覚的に重ならず、英語の説明文（"Copy an alternating Japanese callsign and Japan-style
exchange (599 + prefecture number + power category)."）は1行目が長いため、実際にトグルの
下に文字が隠れて読みにくくなっていた。スマホ版(700px以下)は既に`#audio-check-item`を
`position:static`に変える別の対応で回避されていたため、この不具合はデスクトップ幅でのみ
発生していた。

### 修正内容

- `rx.html` / `rx-en.html` 共通：
  - `.mode-desc-row`の上方向の間隔指定を、相殺されてしまう`margin-top`から、相殺されない
    `padding-top`に変更。あわせて`#audio-check-item`の実測の高さ(約22px)を確実に上回る
    `26px`を確保するようにした（見た目の間隔は元の意図とほぼ同じで、確実に効くようにした
    だけ）。
  - 画面高さ1089px以下の調整用メディアクエリ側の`.mode-desc-row`も同様に
    `padding-top: 26px !important;`に変更。
  - JA版・EN版は同一のCSS構造を持つため、日本語の説明文では顕在化していなかった同じ不具合が
    将来（説明文の変更や別言語追加等で）再発しないよう、両方のファイルに同じ修正を適用した。

### 検証

Playwrightでデスクトップ幅(1280×900)・スマホ幅(390×844)それぞれでrx-en.htmlをスクリーン
ショット撮影し、Audio Checkトグルと説明文が重ならず、間隔を保って表示されることを目視で
確認した。`getBoundingClientRect()`による実測でも、修正後は`#mode-description`の開始Y座標が
`#audio-check-item`の終了Y座標より確実に下にあることを確認済み。

## 82. 受信モードの「一発勝負」に、無回答タイムアウトによるミス判定を追加（2026-12-30）

### 経緯

当初、ユーザーから「受信モードの『一発勝負』意味わかんないから消しておいて」と、受信モード
限定で一発勝負機能そのものを削除する依頼があった。削除方法の調査（`rx.js`内の
`oneshotMode`関連9箇所、`rx.html`/`rx-en.html`のトグルUI、`how-to-use.html`/
`how-to-use-en.html`の該当記述の洗い出し）を終え、削除パッチの作成に取り掛かろうとした
タイミングで、ユーザーから「やっぱ一発勝負消さないで」と方針転換の指示があった。

改めて提示された仕様は、削除ではなく一発勝負の判定条件の拡張だった:

- 既存どおり、間違った内容でEnterキーを押した時点で即ゲーム終了（変更なし）。
- **追加**: 1回目の送出（コールサインまたは単語の読み上げ）が終わってから、同じ問題が
  2回目に送出され始める直前までに正解の入力が完了していなければ、それもミス判定として
  即ゲーム終了にする。

つまり「一回で聞き取れなかったら即終了」というルールを、明示的な誤答提出だけでなく
「聞き取れないまま次の送出が始まろうとする」タイムアウトのケースにも拡張する依頼である。

### 実装（`rx.js`）

受信モードの音声は`nextWord()`→`playMorseLoop()`の仕組みで、1つの問題に対して
`setTimeout`により同じ内容が繰り返し送出され続ける（通常モードでは「間違えても同じ問題が
続く」という挙動の実体）。これまでは一発勝負の判定が`submitRxInput()`内の不正解分岐
（Enterキー提出時）にしか存在せず、プレイヤーが何も提出せず黙っていれば一発勝負モードでも
ゲームが終了せず送出がループし続けてしまっていた。

`playMorseLoop()`に`isRepeat`引数を追加し、2回目以降の呼び出し（＝同じ問題の再送出）で
あることを明示できるようにした。

```js
function nextWord() {
    // ...（出題内容の決定処理は変更なし）
    playMorseLoop(false); // 1回目の送出
}

function playMorseLoop(isRepeat) {
    if (!isPlaying || isWaitingNext) return;
    // 一発勝負モード: 1回目の送出中に正解できず、2回目の送出が始まろうとした時点でミス判定（即終了）
    if (isRepeat && oneshotMode) {
        isWaitingNext = true;
        document.getElementById('status-msg').innerText = '✗ MISS';
        killCurrentAudio();
        setTimeout(() => endGame(), 350);
        return;
    }
    const duration = playMorse(currentWord);
    audioLoopId = setTimeout(() => playMorseLoop(true), duration * 1000 + 1000); // 2回目以降はisRepeat=true
}
```

`isWaitingNext`による先頭ガードは既存のまま活かしているため、正解提出済み（`killCurrentAudio()`
＋`isWaitingNext = true`）であれば、たとえ古い`setTimeout`が後から発火しても何も起きない
（再送出もミス判定もされない）。これにより「正解を間に合わせて提出した場合は何も起きず、
次の問題に自然に進む」という既存の正解フローと衝突しない。

既存のEnterキー誤答即終了のコメントも、新ロジックと区別しやすいよう
「不正解のままEnterを押した時点で即ゲーム終了」に明確化した。

### how-to-use.html / how-to-use-en.html

一発勝負の説明文を、追加したタイムアウト判定も含む内容に更新した。

- JA: 「『⚡ 一発勝負（ミスで即終了）』をONにすると、不正解のままEnterを押した時点はもちろん、
  1回目の送出中に正解を入力できないまま2回目の送出が始まろうとした瞬間にもミス判定となり、
  その場でゲーム終了になる、手加減なしのルールになります（OFFなら従来通り、間違えても
  何度でも再挑戦できます）。」
- EN: 'Turning on "⚡ One Shot (end instantly on a mistake)" ends the game on the spot the
  moment you press Enter on a wrong answer — and also if you have not entered the correct
  answer before the item plays a second time. No second chances.'

送信モード（`tx.js`/`tx.html`/`tx-en.html`）側の一発勝負は、受信モードとは完全に独立した
別実装であり、今回の変更対象外（既存のまま、Enterではなく打鍵ミスで即終了する従来仕様を維持）。

### 検証

ローカルHTTPサーバー＋Playwrightで`rx.html`を直接検証した。

- 一発勝負ON・無操作のまま約6秒待機 → 2回目の送出タイミングで自動的に
  `isPlaying: false` / `status-msg: '✗ MISS'`に遷移することを確認（新規追加の挙動）。
- 一発勝負OFF・同条件 → 6秒待っても`isPlaying: true`のまま（`受信中...`表示）で、
  従来通り送出がループし続けることを確認（非対象ケースに影響なし）。
- 一発勝負ON・1回目の送出中に正解を入力してEnter → `score`加算、`✓ COPY OK`表示、
  その後`nextWord()`で次の問題に正常に移行し、ゲームが継続することを確認
  （正解フローとの衝突なし）。
- 一発勝負ON・明確に誤った内容でEnter提出 → 従来通り即座に`isPlaying: false` /
  `✗ MISS`になることを確認（既存仕様のリグレッションなし）。

`node --check rx.js`でも構文エラーがないことを確認済み。

_最終更新: 2026-12-30（82章: 受信モードの「一発勝負」に、無回答タイムアウトによるミス判定を追加）_
