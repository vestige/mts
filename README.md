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

## 現在の実装（2026-12-25）

- 日本語のレスポンシブ企画ページ
- Canvasによる模式的な地球・衛星軌道アニメーション
- 模擬AOS/LOSの再生・停止・時間スライダー
- ドラッグ回転・ホイール拡大縮小
- GitHub ActionsによるGitHub Pages公開

**注意:** 現在の衛星位置・AOS/LOS・通信リンク・軌道表現は説明用の模擬データです。実運用の判断には使用できません。Cesium、GMAT、YAMCS、XREAL AURAは今後の検証対象です。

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

- CesiumJS + satellite.jsによる公開TLE表示
- 地上局仰角を考慮したコンタクト予測
- 観測フットプリントと時間軸の統合
- Unity / Android XR / XREAL AURAのXR操作
- GMAT・YAMCSとのデータ連携

## License

MIT License（本リポジトリのソースコード）。外部データ・画像・SDKのライセンスはそれぞれの提供元に従います。
