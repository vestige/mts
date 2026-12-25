# Space Window XR

**宇宙と地上を、ひとつの空間に。**

衛星の軌道、地上局コンタクトウィンドウ、観測範囲、テレメトリを空間と時間の両方で理解するXR運用インターフェースの企画サイトです。

## 公開サイト

https://vestige.github.io/mts/

GitHub Pagesを有効化した後に公開されます。

## 現在の実装

- 日本語レスポンシブ企画ページ
- 軽量Canvasによる地球・衛星軌道の模式アニメーション
- 地上局とのコンタクトウィンドウを再生・スライダー操作する概念デモ
- ドラッグ回転・ホイール拡大縮小

**注意:** 現在の衛星位置、AOS/LOS、通信リンク、軌道表現は説明用の模擬データです。実衛星の運用判断には使えません。Cesium、GMAT、YAMCS、XREAL AURAへの接続は今後の検証対象です。

## ローカルで開く

静的HTML/CSS/JSのみで動作します。

```bash
python3 -m http.server 8000
```

ブラウザで http://localhost:8000/mts/ ではなく http://localhost:8000/ にアクセスしてください。

## GitHub Pages

1. Repository **Settings → Pages** を開く。
2. **Build and deployment → Source** を `GitHub Actions` に設定。
3. `.github/workflows/pages.yml` の完了後、https://vestige.github.io/mts/ を確認する。

## 将来の検証

- CesiumJS + satellite.jsによる公開軌道データ表示
- 地上局仰角を考慮したコンタクト計算
- 観測フットプリント・タイムラインの統合
- XREAL AURA向けUnity/Android XRプロトタイプ
- GMAT・YAMCS連携

## License

MIT License（本リポジトリのソースコード）。外部データ・画像・SDKは各提供元のライセンスに従います。
