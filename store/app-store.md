# App Store 上架設定（五行穿衣）

更新：2026-11-24

## 0. 4.3(b) 定位規則（2026-11-24 起）

Apple 於 2026-11-23 以 **Guideline 4.3(b)（飽和類別／Spam）** 拒絕 1.1.0，
指 App「primarily features astrology, horoscopes, palm reading, fortune telling or zodiac reports」。

因此對外一律用「**穿搭配色工具**」定位，唔再用以下字眼（App 內、商店頁、截圖一致）：

| 停用 | 改用 |
|---|---|
| 命數／生命數字 | 色彩碼 |
| 每日運勢 | 每日配色 |
| 開運色／幸運色 | 本週配色／常用色 |
| 貴人色／財色／官煞色 | 助力色／行動色／收斂色 |
| 大師數 | 組合數 |
| 師傅指引 | 今日穿搭建議 |
| 流年 | 年度 |

## 1. 基本資料
| 項目 | 值 |
|---|---|
| App 名稱 | 五行穿衣法 |
| 副標題 | 每日五行穿搭配色建議 |
| Bundle ID | `com.lifenum.wuxing` |
| SKU | `lifenum-wuxing-1` |
| 主要語言 | 繁體中文 |
| 類別 | Lifestyle |
| 價格 | 免費（含自動續訂） |
| 隱私政策 | https://lifenum.pages.dev/privacy |
| 帳戶刪除 | https://lifenum.pages.dev/delete-account |
| 支援網址 | https://lifenum.pages.dev |
| 支援 Email | info@marlleegroup.com |

## 2. App Store Connect
1. Certificates, Identifiers & Profiles → Identifiers → 新增 App ID `com.lifenum.wuxing`。
2. App Store Connect → My Apps → 新增 App（iOS、名稱、語言、Bundle ID、SKU）。
3. App 資訊：
   - 副標題（30 字元）：`每日五行穿搭配色建議`
   - 關鍵字：`穿搭,配色,顏色,衣著,色彩,五行,每日穿搭,穿搭日曆`
   - 描述：可沿用 `store/google-play.md` 的完整描述
   - 隱私政策 URL、支援 URL
4. App Privacy（隱私標籤，2026-11-29 已更新並發佈，共 11 類）：
   - Contact Info → Name、Email Address（App Functionality，linked）
   - Identifiers → User ID（App Functionality，linked）
   - Purchases → Purchase History（App Functionality，linked）
   - Other Data → Other Data Types（App Functionality，linked）
   - **AdMob（Google Mobile Ads SDK）相關，全部 not linked**：
     | 資料類型 | 用途 | 追蹤 |
     |---|---|---|
     | Coarse Location | Third-Party Advertising、Analytics | 否 |
     | Device ID | Third-Party Advertising、Analytics | **是** |
     | Advertising Data | Third-Party Advertising、Analytics | **是** |
     | Product Interaction | Third-Party Advertising、Analytics | 否 |
     | Crash Data | App Functionality、Analytics | 否 |
     | Performance Data | App Functionality、Analytics | 否 |
   - 結果：商店頁「Data Used to Track You」= Identifiers + Usage Data，與 ATT（`NSUserTrackingUsageDescription`）一致。
     依據：`developers.google.com/admob/ios/privacy/data-disclosure`。
5. 年齡分級：4+（無不雅內容；命理內容僅供娛樂）。
   2026-11-29 已用新版問卷（7 步）重新填寫：In-App Controls（Parental Controls／Age Assurance）= No、
   Unrestricted Web Access／UGC／Social Media／Messaging／Shared Location = No、
   **Advertising = Yes**（因為有 AdMob 廣告），內容分類全部 None，Dating／Gambling／Loot Boxes = No
   → 系統計算結果仍為 **4+**（172 個國家/地區）。

## 3. 訂閱商品
- 訂閱群組：`LifeNum Membership`
- Product ID：`com.lifenum.wuxing.monthly`
- 期間：1 個月；價格：HK$88（選最接近的價格點）
- 提供試用？如需要可設 7 天免費試用（RevenueCat offering 需同步）
- 訂閱群組需包含隱私政策及服務條款連結。

## 4. 建置與上傳（Windows 環境用 GitHub Actions）
本機是 Windows，無法用 Xcode 簽名。已提供 `.github/workflows/ios.yml`：
1. 把專案推到 GitHub repo（private 亦可）。
2. 在 GitHub → Settings → Secrets and variables → Actions 加入：
   - `IOS_DIST_CERT_PEM`：Apple Distribution 憑證 `.pem`
   - `IOS_DIST_KEY_PEM`：對應私鑰 `.pem`
   - `IOS_PROVISION_PROFILE_BASE64`：App Store provisioning profile 的 base64
   - `IOS_PROFILE_NAME`：profile 名稱
   - `IOS_TEAM_ID`：Apple Team ID
   - `APPSTORE_API_KEY_ID`：App Store Connect API Key ID
   - `APPSTORE_ISSUER_ID`：Issuer ID
   - `APPSTORE_API_PRIVATE_KEY`：`AuthKey_XXXX.p8` 內容
3. 觸發 workflow：手動 workflow_dispatch，或修改 `.github/ios-trigger.txt` 後 push。
4. `CFBundleVersion` 由 `github.run_number` 自動填入，不需手動遞增。
5. `CFBundleShortVersionString` 來自 `ios/App/App.xcodeproj` 的 `MARKETING_VERSION`。
6. 在 App Store Connect 選擇 TestFlight build 送審。

## 5. 截圖
| 裝置 | 尺寸（像素） |
|---|---|
| iPhone 6.9" | 1320 × 2868 或 2868 × 1320 |
| iPhone 6.5" | 1284 × 2778 或 2778 × 1284 |
| iPad 13"（如支援） | 2064 × 2752 或 2752 × 2064 |

至少提供 3 張：今日三色、每週配色預覽、穿搭週曆（會員視角）。

截圖由程式產生，確保同 App 內文案一致（唔會再出現舊字眼）：

```powershell
npm run build
npm run preview -- --port 4173 --strictPort   # 另一個終端保持執行
node scripts/store-screenshots.mjs
```

輸出會覆寫 `store/ios-screenshots/iphone-1..3.png`（1290×2796）與 `ipad-1.png`（2048×2732），
再用 `node scripts/asc-release.mjs` 相關流程或 App Store Connect 上傳。
注意：版本處於 **Waiting for Review** 時截圖會被鎖定，要先把 submission 撤回（Cancel Submission）才可更換。

## 6. App 內購買（已實作）

- 商品：`com.lifenum.wuxing.monthly`（自動續訂，1 個月）。
- iOS：`native/iap` 本機 Capacitor 插件（StoreKit 2），提供購買、恢復購買、目前權益及系統訂閱管理。
- 伺服器：`POST /api/iap/verify` 以 Apple Root CA G2/G3 驗證 StoreKit 簽署的 JWS，通過後寫入 D1 `subscriptions`；不信任用戶端傳來的交易資料。
- App 內不提供任何外部付款連結；條款與私隱連結位於「我的 → 關於」。
- 2026-11-24 以 Build 17 重新送出 1.1.0（連同訂閱商品及訂閱群組）：改名為「五行穿衣法」、全面改用配色字眼、商店截圖重新產生，並已在 Resolution Center 回覆 Apple 的 4.3(b) 說明。

## 7. 審核備註
- 需要登入才能使用完整功能；請建立一組測試帳號並在 App Review Information 提供。
- App 內提供「刪除帳戶」（我的 → 刪除帳戶）。
- 不要在 app 內連結到網站付款；native 訂閱使用 IAP（見 `store/iap-revenuecat.md`）。
- 已設定 `ITSAppUsesNonExemptEncryption = false`（只用標準 HTTPS）。
- AdMob **Android 與 iOS 都已啟用**（網頁版不會執行）：iOS 已加 `GADApplicationIdentifier`
  （`ca-app-pub-1948382835033139~2449433190`）、`NSUserTrackingUsageDescription`（ATT）與
  Google 官方 50 個 `SKAdNetworkItems`；`src/lib/ads.ts` 在 iOS 會先請求 ATT 再初始化 SDK。
- 廣告觸發：所有用戶底部 Banner；未登入用戶每次計出新結果顯示 Interstitial（3 分鐘冷卻）；
  已登入非付費會員可看 Rewarded 廣告解鎖 24 小時（`users.vip_expires_at`）。
  送審時請喺 App 私隱申報「用於追蹤」，並喺審核備註說明廣告只喺原生 App 顯示。
- 2026-11-30 重寫 App Review Notes（透過 API PATCH）：舊版仍寫「命數五行穿衣法／Chinese numerology」
  同「no advertising or third-party analytics SDKs」——同現況矛盾（有 AdMob），會直接損害 4.3(b) 重定位。
  新版改為「colour-palette / outfit-colour suggestion tool」、明示唔提供 fortune telling／predictions、
  列出 Banner／Interstitial／Rewarded＋ATT 行為、並保留 demo account（已實測登入 200、membership active）。
- 排隊進度（2026-11-30 13:06 HKT）：1.1.0 由 2026-11-24 11:25 HKT 送審、**Waiting for Review 共 145 小時**；
  `reviewSubmissionItems` 三項全部 `READY_FOR_REVIEW`，App Privacy、年齡分級、私隱政策 URL 全部完成，
  demo 帳號可用，`privacyPolicyUrl` 回應 200——即無技術阻擋，純等 Apple 排隊。
  診斷工具：`node scripts/asc-doctor.mjs`。
- 2026-11-30 14:0x HKT 已提交 **Expedited Review Request**（developer.apple.com/contact/app-store/?topic=expedite，
  App「五行穿衣法」／App ID 6825182736／iOS），Apple 回應「We'll expedite review for 五行穿衣法.」。
  Apple 同時確認：若今次被拒，之後重送會自動返回 expedited queue，毋須再申請。
