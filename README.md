# Space Window XR

**宇宙と地上を、ひとつの空間に。**

衛星の軌道、地上局コンタクトウィンドウ、観測範囲、テレメトリを空間と時間の両方で理解するXR運用インターフェースの企画・PoCプロジェクトです。

- **企画・デモサイト:** https://vestige.github.io/mts/
- **作業・検証Issue:** https://github.com/vestige/mts/issues
- **応募先:** https://www.xreal.com/jp/aurathon

## XREAL AURATHON応募までのスケジュール

**目標: 2027年1月2日までに応募を完了する。** 応募締切は **2027年1月3日 23:59（公式サイトで最終確認すること）**。短期間のため、PoC 1と2を必須、PoC 3を時間に応じた追加検証とします。

| 日程 | 作業 | 成果物・確認事項 | Issue |
| --- | --- | --- | --- |
| 12/25 | 企画サイト・模式デモ | GitHub Pages、再生・停止・時刻操作を確認 | 完了 |
| **12/26〜12/27** | **PoC 1：実衛星の軌道表示** | 公開TLE + satellite.js + Cesium。日時を変えて位置を検証 | [#1](https://github.com/vestige/mts/issues/1) |
| **12/28〜12/29** | **PoC 2：地上局とコンタクト** | 仰角からAOS/LOSを計算し、通信可能区間を表示・検証 | [#2](https://github.com/vestige/mts/issues/2) |
| 12/29〜12/30 | XRならではのユースケース整理 | 2D/裸眼3D/XRの違い、シナリオを言語化 | [#4](https://github.com/vestige/mts/issues/4) |
| 12/30〜12/31 | PoC 3：XR環境の最小検証 | Android XR / Unityで地球と操作UIの技術検証（時間制限あり） | [#3](https://github.com/vestige/mts/issues/3) |
| 12/30〜1/2 | 企画書・動画・応募内容 | PDF、サイトURL、実装済み/構想の明示、応募規約の確認 | [#5](https://github.com/vestige/mts/issues/5) |
| **1/1〜1/2** | **応募提出・受付確認** | 締切前にフォーム提出、受付結果を確認 | [#6](https://github.com/vestige/mts/issues/6) |

> 日程は作業目標です。PoCが予定通りに進まなくても企画書作成と応募提出を優先し、応募を遅らせない方針です。応募条件・日時は変更される可能性があるため公式募集要項を必ず再確認してください。

### 優先順位・判断基準

1. **Must:** [#1 実軌道](https://github.com/vestige/mts/issues/1)、[#2 コンタクト計算](https://github.com/vestige/mts/issues/2)、[#5 応募資料](https://github.com/vestige/mts/issues/5)、[#6 提出](https://github.com/vestige/mts/issues/6)。
2. **Should:** [#4 XRの体験価値](https://github.com/vestige/mts/issues/4) を説明できること（PoCと並行）。
3. **Could:** [#3 XRエミュレーター](https://github.com/vestige/mts/issues/3)。SDK・実機制約に阻まれた場合は検証結果と次の方針を記録する。

### Issueの進め方

各Issueには **作業内容 / 確認すること / 完了条件 / 記録欄** を用意しています。

- 作業・検証を終えたらチェックボックスを更新する。
- 実施日、使用データ、開発環境、スクリーンショットまたは動画、問題点をIssueに追記する。
- 完了条件を満たしたらIssueをCloseする。満たせない場合は未検証の項目と理由を残す。
- 実軌道計算、地上局幾何学、通信成立条件は混同しない。デモであることを明示する。

## 現在の実装（2026-12-26）

- 日本語のレスポンシブ企画ページ
- Canvasによる模式的な地球・衛星軌道アニメーション
- 模擬AOS/LOSの再生・停止・時間スライダー
- ドラッグ回転・ホイール拡大縮小
- GitHub ActionsによるGitHub Pages公開


## コンセプト

Space Weekで体験したCesiumの裸眼3D表示と観測データのオーバーレイを着想源として、次の情報を同一空間・時間上で可視化します。

- 地球・衛星と衛星軌道
- 地上局との位置関係と通信可能な軌道区間
- AOS/LOS、コンタクトウィンドウ
- 観測範囲・観測データのオーバーレイ
- テレメトリ、運用状態
- 時間の早送り・巻き戻し、XR空間での選択・操作

## ローカル実行

現在のサイトは静的HTML/CSS/JavaScriptで動作します。

```bash
python3 -m http.server 8000
```

http://localhost:8000/ にアクセスしてください。

## GitHub Pages

`main`へのpushで `.github/workflows/pages.yml` がデプロイします。PagesのSourceは **GitHub Actions** を使用します。

## 将来の展望

- 観測フットプリントと時間軸の統合
- Unity / Android XR / XREAL AURAのXR操作
- GMAT・YAMCSとのデータ連携

## License

MIT License（本リポジトリのソースコード）。外部データ・画像・SDKのライセンスはそれぞれの提供元に従います。

## ISS実軌道デモ（#1・#2）

ローカル起動後に [orbit.html](orbit.html) を開く。企画ページのCanvasは模式データ。別ページはCesiumJS 1.127.0（Natural Earth II）と satellite.js 6.0.1 をCDNから読み込むため、ネット接続とWebGLが必要。

- [CelesTrak GP / ISS 25544](https://celestrak.org/NORAD/elements/gp.php?CATNR=25544&FORMAT=TLE) を2026-12-26 09:31:18 UTCに取得。epoch は2026-12-25 16:51:43 UTC。提供元の利用条件に従う。実運用には使わない。
- 取得から24時間を再生する固定データ。自動更新なし。更新時は iss.json の取得UTCと2行を一緒に差し替える。取得失敗・検査不合格時は orbit.mjs 内の保存版を使用。epoch が7日より古い場合は警告する。
- SGP4の位置を恒星時で地球固定座標に変換。日本での訓練例として東京中心部の概略位置（35.68°N, 139.76°E、高さ0 m）に仮想局を置く。地形・大気・無線条件は考慮しない。
- 仰角が閾値以上の区間を10秒刻みで探索し境界を二分探索。10秒未満の短いパスは見落とし得る。

### 2026-12-26 ローカル検証

Node 24.2.0。再現は一時ディレクトリに依存を入れて実行する。

```sh
deps=$(mktemp -d)
npm install --prefix "$deps" satellite.js@6.0.1
NODE_PATH="$deps/node_modules" node test.mjs
```

- [Where the ISS at? の比較値](https://api.wheretheiss.at/v1/satellites/25544/positions?timestamps=1798277478,1798277538) と09:31:18、09:32:18 UTCで比較。北東へ移動し、緯度・経度差は各0.000002°未満、高度差は3 m未満。同じTLEによる計算比較で、実測精度の保証ではない。
- 10°で4パス。全境界の仰角差0.001°未満、1秒刻みとの時刻差1 ms以内。開始前・中間・終了後の判定と30°での短縮を確認。
- Chromeで[PC幅](docs/desktop.png)・[スマホ幅](docs/mobile.png)を確認。再生・停止、パス選択、60°で該当なし、不正なJSON内容で保存版への切り替えを確認。GitHub Pagesと実機は未確認。

[XR訓練シナリオと応募用概要案（#4）](docs/xr.md)

## Sky View（#7）

[東京の天球図](orbit.html#sky) は2番目のパスを開きます。北が上、東が右、外周が地平線。白い点がISS、矢印が進行方向です。天球図下のスライダーは地平線を超える通過の前後1分を含む範囲、UTC欄のスライダーは24時間を操作します。

東京の2026年12月26日16時台（UTC）の例では、最低仰角10°で5分04秒、方位の幅97.9°。これは北をまたぐ方位角の変化範囲で、天球上の弧の長さとは異なります。最大仰角は1秒刻みで約19.44°。最低仰角を30°にすると軌跡は残り、見通し区間が消えます。固定局の過去データで、カメラ・方位センサーは使用しません。

[PC幅](docs/sky-desktop.png) / [スマホ幅](docs/sky-mobile.png)

## Earth ViewとSky Viewの同時表示（#8）

[同時表示](orbit.html#both) では、地球と東京の天球を同じUTC時刻で再生します。スマホ幅では縦に並びます。再生中も表示と速度（1・10・30・60倍）を変更できます。「次のパス」は現在の最低仰角を満たす次の通過の中央に移動し、再生を停止します。24時間の範囲内に次のパスがなければ選択できません。

[PCでの表示例](docs/dual-view.png)
