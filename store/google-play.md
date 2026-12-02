# Google Play 上架設定（命數五行穿衣法）

更新：2026-10-21

## 1. 基本資料
| 項目 | 值 |
|---|---|
| 應用程式名稱 | 命數五行穿衣法 |
| Package name | `com.lifenum.wuxing` |
| 預設語言 | 繁體中文（zh-TW） |
| 類別 | Lifestyle（生活品味） |
| 免費 / 內購 | 免費下載，含每月訂閱 |
| 隱私政策 | https://lifenum.pages.dev/privacy |
| 帳戶刪除 | https://lifenum.pages.dev/delete-account |
| 支援 Email | info@marlleegroup.com |
| 網站 | https://lifenum.pages.dev |

## 2. 簽名與 AAB
- 上傳金鑰：`D:\LifeNum\.keys\lifenum-upload.jks`（alias `upload`）
- 密碼：`D:\LifeNum\android\keystore.properties`（**兩者必須備份，遺失會無法更新 app**）
- 已建置：`D:\LifeNum\android\app\build\outputs\bundle\release\app-release.aab`
- 重新建置：
  ```powershell
  $env:JAVA_HOME='C:\Users\user\.jdks\jdk-21.0.12.1+1'
  cd D:\LifeNum; npm run build; npx cap sync android
  cd android; .\gradlew.bat bundleRelease
  ```
- Play Console → 設定 → 應用程式完整性 → 選擇 **Play App Signing**，上傳上述 upload key。

## 3. Play Console 建立 app
1. Create app → 名稱、語言、App、Free。
2. 確認套件名稱 `com.lifenum.wuxing`。
3. 內部測試 → 上傳 `app-release.aab`，加入測試人員。
4. 完成 Store listing、Data safety、Content rating、Target audience、Ads、App access。

## 4. 商店文案（繁中）
**短描述（≤80 字）**
> 用生日與每日干支算出專屬幸運色，每天穿對顏色，提升氣場。

**完整描述**
> 命數五行穿衣法結合生命數字、每日干支與五行生剋，為你計算每天的專屬穿搭配色。
>
> • 今日三色：主色、輔色、點綴色與少用色
> • 每週運程：一週運勢、最旺日與留意日
> • 週曆：一週七天的穿搭建議與文字說明
> • 個人檔案：生命數字、本命五行、開運色與流年
> • 穿搭記錄：記下每日配色與心情
> • 繁體中文、簡體中文、English

**關鍵字（Apple 用，≤100 字元）**
> 五行,穿衣,幸運色,每日運勢,生命數字,命理,穿搭,週運程,顏色,干支

## 5. 圖像素材
| 素材 | 規格 |
|---|---|
| App icon | 512 × 512 PNG（32-bit） |
| Feature graphic | 1024 × 500 PNG/JPEG |
| 手機截圖 | 最少 2 張，16:9 或 9:16，最長邊 ≤ 3840px |
| 7 吋 / 10 吋平板 | 選填 |

App 內圖示與啟動圖已在 `public/icons`、`android/app/src/main/res`。

## 6. Data safety（資料安全表）
- 收集：Email、姓名、出生日期、購買記錄、帳戶 ID。
- 用途：帳戶管理、app 功能、付款。
- 傳輸加密：是。
- 可要求刪除：是（app 內「我的 → 刪除帳戶」）。
- 分享給第三方：Cloudflare（托管）、Stripe（網頁付款）、RevenueCat（商店內購）、Google AdMob（廣告）。
- 出售資料：否。廣告：是（AdMob 橫幅與插頁，見第 9 節）。
- AdMob 相關資料類型（依 Google Mobile Ads SDK 官方披露，2026-11-29 已於 Play Console 填報）：
  | 資料類型 | 收集 | 分享 | 用途 |
  |---|---|---|---|
  | 大概位置（IP 推算） | 是 | 是 | 廣告或行銷、數據分析、詐欺防範 |
  | 應用程式互動 | 是 | 是 | 廣告或行銷、數據分析、詐欺防範 |
  | 當機記錄、其他的應用程式效能資料 | 是 | 是 | 數據分析、詐欺防範 |
  | 裝置 ID 或其他 ID（Advertising ID） | 是 | 是 | 廣告或行銷、數據分析、詐欺防範 |
  以上均為「需要收集（使用者無法關閉）」，且非暫時性處理。
- App content → 廣告聲明：**是，我的應用程式內含廣告**（商店會顯示「含廣告內容」標籤）。
- App content → 廣告 ID 聲明：**是**（用途勾選「應用程式功能／數據分析／廣告或行銷」，實際勾選廣告或行銷＋數據分析）。
  `AndroidManifest.xml` 由 AdMob SDK manifest merge 加入 `com.google.android.gms.permission.AD_ID`，無需手動宣告。

## 7. 訂閱商品（Google Play）
- Product ID：`lifenum_monthly`
- Base plan：`monthly`（auto-renewing）
- 價格：HK$88 / 月（可按市場定價）
- 寬限期：7 天；帳戶保留：30 天（建議）
- 啟用後在 RevenueCat 匯入，見 `store/iap-revenuecat.md`。

## 8. 審核注意
- App 內註冊／登入可用（Email + 密碼）。
- 刪除帳戶必須在 app 內可完成（已實作）。
- 若審核員需要測試帳號，請在 App access 提供一組測試會員（另行建立）。
- 不要在 app 內顯示「到網站付款」等外部購買連結（避免違反計費政策）。

## 9. 廣告（Google AdMob，正式環境）
- 插件：`@capacitor-community/admob` 8.4.2；Android 與 iOS 都會初始化，**一般網頁瀏覽器唔會**（`src/lib/ads.ts` 以 `Capacitor.getPlatform()` 判斷）。
- App ID（AdMob 帳戶 `pub-1948382835033139`）
  - Android：`android/app/src/main/AndroidManifest.xml` → `ca-app-pub-1948382835033139~4307340153`
  - iOS：`ios/App/App/Info.plist` → `GADApplicationIdentifier = ca-app-pub-1948382835033139~2449433190`
- 廣告單元（`AD_UNITS`，`src/lib/ads.ts`）
  | 平台 | Banner | Interstitial | Rewarded |
  |---|---|---|---|
  | Android | `…/4616431534` | `…/5402899594` | `…/1203479336` |
  | iOS | `…/8631698160` | `…/2066289818` | `…/7127044808` |
- 顯示邏輯
  - **Banner**：所有用戶（未登入／免費／VIP）都會顯示於底部。
  - **Interstitial**：未登入用戶每次計出新結果（完成檔案或切換日期）時顯示，3 分鐘冷卻。
  - **Rewarded**：已登入但非付費會員，在「今日」頁鎖定卡可點「觀看廣告解鎖 24 小時」；
    完整觀看後呼叫 `POST /api/ads/reward`，伺服器寫入 `users.vip_expires_at`（+24 小時，最多可疊至 48 小時）。
- iOS 額外設定：`NSUserTrackingUsageDescription`（ATT 提示）、`SKAdNetworkItems`（Google 官方 50 個識別碼）、
  啟動時先 `requestTrackingAuthorization()` 再 `initialize()`。
- 版面：成功載入 Banner 後才設定 CSS 變數 `--ad-banner-height: 60px`，
  底部導航、toast、`pwa-update` 與彈層底部按鈕會自動讓位，唔會被遮住。
- app-ads.txt：`public/app-ads.txt`，部署後可於 `https://lifenum.pages.dev/app-ads.txt` 讀取
  ```
  google.com, pub-1948382835033139, DIRECT, f08c47fec0942fa0
  ```
  同時要在 AdMob 後台「應用程式 → app-ads.txt」填 `lifenum.pages.dev`（開發者網站網域），
  並確認該 App 已連結 Play 商店網址，AdMob 才會驗證得到。
- 上架前檢查：
  1. Play Console → Data safety 更新為「有廣告」並申報 Advertising ID（**已完成**，見第 6 節）。
  2. App Store Connect → App 私隱 申報「用於追蹤」與廣告資料（配合 ATT）。
  3. AdMob 帳戶完成付款資料、app 審核，並確認無無效流量警告。

## 10. 版本與上傳
- 現時版本：`versionName 1.1.1`／`versionCode 4`（`android/app/build.gradle`）。
- 每次上版：改 `versionCode` +1、`versionName`，並保持與 iOS `MARKETING_VERSION` 一致。
- 手動觸發 **Android Release AAB** workflow，產物 `lifenum-release-aab`（Actions → 該次 run → Artifacts）。
- 自動上傳 Play internal track 需要 GitHub Secret `GOOGLE_PLAY_SERVICE_ACCOUNT_JSON`；
  未設定時 workflow 只會產生 AAB，需到 Play Console → 測試 → 內部測試 → 上傳 AAB 手動發佈。
  上傳後再由內部測試 Promote 到正式版（API 不會代做）。
- 2026-11-29 正式版送審紀錄：production track 建立 `4 (1.1.1)` release、100% rollout、版本資訊（zh-TW）已填，
  並連同「廣告聲明」、「廣告 ID 聲明」、「資料安全性」三項變更一併送審。
- 2026-12-02 核查結果：**已通過審查並上架**。Play 公開頁（`hl=zh_TW&gl=HK`）可讀取
  `com.lifenum.wuxing`，版本 `1.1.1`、最後更新 `2026年11月29日`，更新說明與
  `store/whats-new-1.1.1.txt` 一致。商店標題仍為「命數五行穿衣法」（iOS 已改名「五行穿衣法」）。
  GitHub Actions 最新一次 `Android Release AAB`（run 5，2026-11-27）的
  「Upload to Google Play (internal track)」仍然 `skipped`，即 `GOOGLE_PLAY_SERVICE_ACCOUNT_JSON` 未設，
  下次改版仍要手動上傳 AAB。
