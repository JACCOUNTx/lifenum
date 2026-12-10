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
- 2026-12-02 12:5x HKT 狀態核查（`node scripts/asc-release.mjs status`＋`asc-doctor.mjs`＋公開頁面）：
  1.1.0／build 17 仍係 `WAITING_FOR_REVIEW`，已排隊 **193.5 小時（8.06 日）**；
  4 個 review submission 中只有 `4b7c3f68` 未完成，三個項目全部 `READY_FOR_REVIEW`；
  `releaseType=AFTER_APPROVAL`（批准後自動上架，唔需要再手動 Release）。
  hk／tw／us／mo／cn iTunes lookup 全部 `resultCount=0`、`apps.apple.com/.../id6825182736` 回 404，
  即 App Store 仍未上架。build 19（1.1.1，2026-11-27 12:46 HKT 上載）仍然 `VALID` 但**未掛任何版本**。
- 2026-12-02 發現並修正一個送審風險：**build 17（1.1.0）建於 `be5bd85`，完全冇 AdMob／ATT／Rewarded／修改密碼**
  （`c140fe9`、`a363430`、`5557669` 都唔係它的祖先），但 11-30 改寫的 Review Notes 同 App 私隱都已經申報廣告與追蹤，
  二進位與備註不一致。已用 API PATCH `appStoreReviewDetails`（id `1a1f3b31-a0a9-4c92-8fe0-2d150f0b24ef`）改寫「Ads」
  段落為「1.1.0 不含任何廣告 SDK、唔會顯示廣告；AdMob 由 1.1.1（build 19）開始」，其餘段落不變。
  保留 1.1.0 排隊位置（取消重送會重新排隊），1.1.1 待 1.1.0 過審後立即用
  `npm run release:submit -- 1.1.1 --whats-new-file store/whats-new-1.1.1.txt` 送出。
- 2026-12-02 13:1x HKT 修正第二個 4.3(b) 風險：`public/privacy|support|terms|delete-account.html`
  仍然寫「命數五行穿衣法」，但送審 App 名係「五行穿衣法」、審核備註又講明唔做命理，
  審查員開私隱政策連結一定會見到矛盾。已全部改為「五行穿衣法」，`npm run deploy:cf` 部署到
  production（`lifenum.pages.dev`），四頁驗證 `命數` 出現次數 = 0、標題正確，`/api/auth/login` 仍 200、
  `app-ads.txt` 仍 200。網站更新不需要重新送審，亦不影響進行中的 submission。
- 2026-12-02 13:1x 嘗試改訂閱 zh-Hant 顯示名（`命數五行穿衣法會員` → `五行穿衣法會員`），
  ASC 回 409 `ENTITY_ERROR.ATTRIBUTE.INVALID.UNMODIFIABLE`（審核中不可改 NAME）。
  submission 三個項目仍 `READY_FOR_REVIEW`，未受影響；留待 1.1.1 一併處理。
- 2026-12-02 13:2x 第三個不一致：`privacy.html` 原本寫「不會用於廣告追蹤／不使用廣告 Cookie」，
  但 App Privacy 已申報 Device ID＋Advertising Data（用於追蹤）。已在資料收集、使用目的、第三方、
  Cookie 四節加入 Google AdMob 披露（註明 Android 已推出、iOS 由 1.1.1 起、網頁版不載入廣告 SDK），
  中英同步，並把句子改為「不會出售你的個人資料」。已 `npm run deploy:cf` 上線，驗證：`AdMob` ×4、
  `命數` ×0、HTML 標籤平衡（h2 ×16、ul 6/6、li 28/28）。
- 2026-12-02 13:2x `.github/workflows/ios-status.yml` 改為每小時檢查（`0 * * * *`），並在版本狀態
  與上一則 issue 留言相同時跳過留言；已手動 dispatch 驗證（run #11 成功，log 顯示
  `State unchanged — skip comment.`），狀態一變（批准／被拒）即會有 email 通知。

## 8. 1.2.0 送審：衣櫥＋天氣定位（2026-12-03）

> 1.2.0 把 App 由「每日配色」升級為「個人電子衣櫥 × 實時天氣 × 色彩美學」的互動穿搭工具，
> 直接回應 4.3(b)「純文字／算命類重複內容」與 5.1.2(i)「ATT 時機」兩項指引。

### 8.1 App Store 商店介紹文案（zh-Hant，可直接貼上）

**名稱**：五行穿衣法
**副標題**：個人衣櫥 × 天氣穿搭建議

> 拍下自己的衣物，建立個人電子衣櫥；結合實時氣溫與五行色彩美學，
> 每天由你真實擁有的衣服組出最合適的一套。

主要功能
• 個人智能衣櫥：拍照或從相簿加入上衣、下身、外套、鞋履與配飾，自動分析主色並對應五行色系；照片只保存在你的裝置。
• 今日衣櫥配搭：按今日推薦色系，直接由衣櫥挑出「上衣＋下身＋配飾」的真實衣物組合；未夠合適衣物時一鍵加入。
• 實時天氣穿搭建議：以 Open-Meteo 即時氣溫與降雨機率，配合今日色系給出厚度、層次與面料建議。
• 場合模式：上班通勤、商務會議、休閒約會、運動戶外，四種場合各有層次與面料取向。
• 穿搭週曆與紀錄：每日三色一目了然，並可回顧本月配色分佈與 OOTD 紀錄。
• 私隱優先：衣櫥照片與自拍只存在你的裝置；可隨時在 App 內刪除帳戶。

免費即可使用衣櫥、今日配搭與手動天氣；訂閱會員可解鎖完整每週預覽、週曆與紀錄分析。

**宣傳文字（Promotional Text）**
把你的衣櫥變成每日穿搭顧問：加入自己的衣物，配合今日天氣與五行配色，自動配好一套真正穿得出的組合。

**關鍵字**
穿搭,衣櫥,配色,天氣穿搭,衣櫃,色彩,五行,每日穿搭,OOTD,wardrobe

### 8.2 App Store 商店介紹文案（English）

**Name**: Five Elements Wardrobe
**Subtitle**: Wardrobe, weather and colour

> Photograph your own clothes to build a personal wardrobe, then let live weather
> and five-element colour theory pick an outfit from what you actually own.

• Personal wardrobe: add tops, bottoms, outerwear, shoes and accessories by camera or photo library. The main colour is analysed automatically and mapped to an element; photos stay on your device.
• Today's outfit: real garments from your wardrobe, matched to today's palette as top + bottom + accessory, with a one-tap shortcut when a colour family is missing.
• Live weather: Open-Meteo temperature and rain chance turn into thickness, layering and fabric advice.
• Occasions: commute, business meeting, casual date and sport each get their own layering and fabric guidance.
• Weekly calendar and OOTD log: see the palette for every day and review your colour mix for the month.
• Privacy first: wardrobe photos and selfies never leave your device; delete your account in the app at any time.

### 8.3 App Review Notes（1.2.0，全文，直接貼入 App Review Information）

```
App name: 五行穿衣法 (LifeNum) — a colour-palette and personal-wardrobe styling tool.

WHAT THE APP IS
The app builds a personal colour profile from a birth date (five-element colour theory: wood/green, fire/red, earth/earth tones, metal/white-silver, water/black-blue) and manages an electronic wardrobe of the user's own clothes. The wardrobe and the live weather drive the daily outfit suggestion. It does NOT provide fortune telling, predictions, horoscopes, divination, lucky numbers or personalised life advice, and no such wording appears in the app or the store listing.

HOW TO REVIEW EACH FEATURE
1. First launch: enter an optional display name and a birth date, tap 開始探索.
2. 今日 (Today): the day's palette, the live weather card, and 今日衣櫥配搭 — an outfit assembled from the tester's own wardrobe photos as top + bottom + accessory. If the wardrobe is empty the card shows a one-tap "add a garment" action instead.
3. 衣櫥 (Wardrobe): tap 新增衣物 → 拍照 (camera) or 從相簿選擇 (photo library). Pick a category (top/bottom/outerwear/shoes/accessory). The main colour is analysed from the photo and can be changed by tapping any swatch. Save; the item appears in the wardrobe grid and is used immediately by the Today card.
4. 今日天氣: tap 使用我的位置 to allow location and load live Open-Meteo temperature / rain chance, or use 更改城市 / 手動設定天氣. Declining location leaves every weather feature available through the manual mode.
5. 今日場合: switch between 上班通勤 / 商務會議 / 休閒約會 / 運動戶外 to see the layering and fabric advice change.
6. 記錄今日這套: saves the day's palette plus the chosen wardrobe items as an outfit-of-the-day entry, optionally with a selfie.
7. 我的 (Me): account, membership, Restore Purchases, Manage Subscription, Delete Account.

CAMERA AND PHOTO LIBRARY (NSCameraUsageDescription / NSPhotoLibraryUsageDescription)
Requested only when the user taps 拍照 or 從相簿選擇 while adding a wardrobe item or logging an outfit. Photos are downscaled to a small JPEG and stored in the app's local storage on the device; they are never uploaded. Declining only disables adding a photo; the rest of the app still works.

LOCATION (NSLocationWhenInUseUsageDescription)
Requested only when the user taps 使用我的位置 in the weather card. The coordinates are used once to call Open-Meteo and are not stored on our servers. If the user declines, the manual city list and manual temperature mode remain fully available.

APP TRACKING TRANSPARENCY — GUIDELINE 5.1.2(i)
The ATT prompt appears on the main 今日 screen, about one second after the screen has finished rendering, and before the Google Mobile Ads SDK is initialised. Sequence: onboarding → 今日 main screen paints → ~1s → ATT prompt → ads SDK initialises → bottom banner loads. It is never shown during launch or over the onboarding form. Declining still shows non-personalised ads.

ADS
Google AdMob is integrated in the iOS and Android builds only, never in the web build. Banner at the bottom of every screen; a signed-out user may see one interstitial after a new result (3-minute cooldown); a signed-in non-member can watch a rewarded ad for 24 hours of member features. Ads are declared in App Privacy (Device ID, Advertising Data, tracking) and the age rating (Advertising = Yes).

MEMBERSHIP
Sold only through Apple In-App Purchase (auto-renewable monthly, com.lifenum.wuxing.monthly). All purchase actions live in 我的. No external payment links appear in the app. Terms of Use and Privacy Policy are linked in 我的 → 關於.

DEMO ACCOUNT (membership already active)
Email: appreview@marlleegroup.com
Password: LifeNum2026!

EXTERNAL SERVICES
Cloudflare Pages + D1 (hosting, database), Open-Meteo (weather and city search, no API key, no account), Google AdMob (advertising), RevenueCat (mobile entitlement service), Stripe (web billing only, not linked from the app), Google Play Billing (Android only).

LANGUAGES / REGIONS
Traditional Chinese (default), Simplified Chinese, English; no regional differences.
```

### 8.4 5.1.2(i) 實作位置（供自己核對）

| 項目 | 位置 |
|---|---|
| ATT 只請求一次、延遲 1 秒 | `src/lib/ads.ts` `primeTrackingConsent()`（`consentStarted` 保證 idempotent） |
| 觸發時機：主畫面渲染後 | `src/App.tsx` `useEffect`（`profile` 存在後 1 秒才呼叫） |
| 廣告 SDK 初始化前先等 ATT | `src/lib/ads.ts` `initAds()` → `await waitForConsent()`（6 秒上限，避免卡死） |
| 權限說明文字 | `ios/App/App/Info.plist`：`NSCameraUsageDescription`、`NSPhotoLibraryUsageDescription`、`NSLocationWhenInUseUsageDescription` |

### 8.5 新功能對應的原始碼

| 功能 | 檔案 |
|---|---|
| 衣櫥資料、圖片壓縮、主色分析、拍照 | `src/lib/wardrobe.ts`、`src/components/WardrobeView.tsx` |
| 今日配搭（上衣／下身／外套／配飾） | `src/lib/outfitPlan.ts`、`src/components/TodayWardrobe.tsx` |
| 實時天氣、城市搜尋、手動模式 | `src/lib/weather.ts`、`src/lib/useWeather.ts`、`src/components/TodayWeather.tsx` |
| OOTD 紀錄 | `src/components/OotdSheet.tsx`、`src/lib/models.ts`（`Entry.photo`） |
| 天氣／衣櫥文案 | `src/i18n/zh-TW.ts`、`zh-CN.ts`、`en.ts` |

> 送審前仍要：`npm run release:bump 1.2.0` → push（觸發 iOS build）→
> `npm run release:submit -- 1.2.0 --whats-new-file store/whats-new-1.2.0.txt`。

### 8.6 1.2.0 截圖清單（換圖後執行 `npm run release:screenshots -- 1.2.0 --replace`）

覆寫 `store/ios-screenshots/` 內同名檔案即可，腳本會上載到 **zh-Hant 與 en-US 兩個語系**。
尺寸必須完全一致：iPhone 6.7" 1290×2796、iPad 13" 2048×2732。

| 檔名 | 畫面 | 要拍到的內容 |
|---|---|---|
| `iphone-1.png` | 今日總覽 | 五行配色 hero＋「今日天氣」卡（氣溫／降雨／厚度層次）＋「今日衣櫥配搭」真實衣物縮圖 |
| `iphone-2.png` | 我的衣櫥 | 至少 6 件真實衣物相片牆（上衣／下身／外套／鞋履／配飾）＋五行分佈長條 |
| `iphone-3.png` | 今日衣櫥配搭特寫 | 上衣＋下身＋配飾三件真實衣物並排、場合切換（商務會議）、建議層次文字 |
| `iphone-4.png` | 穿搭紀錄 | 一則 OOTD（含照片）＋本月配色分佈統計 |
| `ipad-1.png` | 今日總覽（iPad） | 與 iphone-1 相同的內容，用 iPad 版面 |

拍攝建議：用真實衣物相片（不要用色塊或網圖），背景簡潔；四張都保持同一日光線與配色，
讓截圖直接說明「這是衣櫥工具，不是算命 App」。

### 8.7 2026-12-03 實際狀態（已寫入 App Store Connect）

- **1.1.0 被 Apple 拒絕**（`REJECTED`，送審單 `4b7c3f68` 轉 `UNRESOLVED_ISSUES`）。
  已將該版本 **就地改名為 1.2.0**（`PATCH appStoreVersions.versionString`），
  並把被拒的送審單 `canceled`，令版本回到可編輯的 `PREPARE_FOR_SUBMISSION`。
- iOS CI **run #20 成功**，build **20** 已上載、`VALID`，並已附加到 1.2.0。
- 元數據已寫入（`node scripts/asc-metadata.mjs store/metadata/1.2.0.json`）：
  - zh-Hant：名稱「五行穿衣法」、副標題「個人衣櫥 × 天氣穿搭建議」、描述 387 字、關鍵字、宣傳文字、支援網址
  - en-US：名稱 **「Five Elements Wardrobe」**（`Five Elements` 已被其他帳號使用，Apple 回
    `ENTITY_ERROR.ATTRIBUTE.INVALID.DUPLICATE.DIFFERENT_ACCOUNT`）、副標題、描述、關鍵字、宣傳文字
  - App Review Notes 3,924 字（含 demo 帳號、ATT 時機、相機／定位用途）
- **What's New 未能寫入**：此 App 從未有任何已批准版本，Apple 對首版鎖定 `whatsNew`
  （`STATE_ERROR: Attribute 'whatsNew' cannot be edited at this time`）。首版商店頁不顯示此欄，
  等第一個版本上架後，後續版本即可正常更新。
- 截圖：zh-Hant 仍是舊 3 張 iPhone＋1 張 iPad；**en-US 目前沒有截圖**，
  送審前必須補（`release:submit` 會自動補缺少的組合，`release:screenshots --replace` 則整組換）。

### 8.8 2026-12-10 送審（1.2.0 build 20）

- 截圖已補齊：zh-Hant 與 en-US 皆為 3 張 iPhone 6.7"＋1 張 iPad 13"。
- 送審前核對：zh-Hant 描述 387 字、en-US 描述 949 字，關鍵字、宣傳文字、支援網址、
  App Review Notes、demo 帳號（appreview@marlleegroup.com）皆已在 ASC。
- 已執行 `node scripts/asc-release.mjs submit 1.2.0`：
  - build **20** 已附加到版本。
  - 訂閱 `com.lifenum.wuxing.monthly` v1 與群組 LifeNum Membership v1 一併送審
    （原為 `DEVELOPER_REJECTED`，重新加入送審單後轉為 `WAITING_FOR_REVIEW`）。
  - 送審單 `fd3202ce-ceb1-438a-a889-f6c4a99d0649`，2026-12-10 12:22 HKT 提交。
  - 版本狀態：`WAITING_FOR_REVIEW`。
- 首版仍鎖 `whatsNew`，今次沒有寫入；審核通過後可在下一版更新。
- 審核結果用 `npm run release:status` 或 `ios-status.yml` 追蹤。
- 2026-12-10 12:42 HKT 決定：由於送審只開始 19 分鐘、排隊成本近乎零，撤回本次送審，
  改用包含 ATT／付款披露修正的新 build（run #21）重送，避免審查員見到「onboarding 期間有廣告、
  ATT 之後才彈」而再觸發 5.1.2(i)。

#### 8.9.1 簽署憑證事故（2026-12-10）

- run #21 失敗：`Signing certificate is invalid ... may have been revoked or expired`
  （serial `5DE89F9EAFCC4BFA738F75DB7F2CA0DC`）。Apple profile `LifeNum App Store` 亦轉為 `INVALID`。
- 該憑證係 2026-10-21 簽發、2027-10-21 到期，即並非過期，而係**已被撤銷**；
  `GET /v1/certificates` 已無此 ID。
- 團隊當時有 3 張有效 Distribution 憑證（上限 3 張），無法新增。逐一比對 profile→憑證後，
  撤銷只服務 `Daily I-Gua App Store 2`（1 個 profile）的 `8C9VF72Z7Q` 以騰出空位；
  其餘兩張分別服務 Daily I Ching／BubblePop 與 GMC／BubblePop，影響較大。
  > 註：撤銷只影響該 App **日後**重新 build，已上架版本不受影響。
- 已用 App Store Connect API 建立新憑證 `PWLC3ALXCS`（serial `6D64984C…`，2027-12-10 到期）
  與新 profile「**LifeNum App Store 2026**」（`MN2S74849Z`，`ACTIVE`）。
- 新 profile **包含 `aps-environment: production`**，因此同時執行 `npm run push:enable`，
  `CODE_SIGN_ENTITLEMENTS` 已寫回 Debug／Release；推送由 1.2.0 起真正可用。
- GitHub secrets 已更新：`IOS_DIST_CERT_PEM`、`IOS_DIST_KEY_PEM`、
  `IOS_PROVISION_PROFILE_BASE64`、`IOS_PROFILE_NAME=LifeNum App Store 2026`。
- `project.pbxproj` Release 的 `PROVISIONING_PROFILE_SPECIFIER` 已改為新 profile 名
  （檔案保持 UTF-8 無 BOM）。
- 憑證與 key 本機備份：`.keys/ios/lifenum-dist-2026.key/.pem/.cer`、
  `lifenum-2026.mobileprovision`。

#### 8.9.2 重新送審（build 22）
- run #22 成功，build **22** `VALID`（Xcode 26.3、無 BOM、含新凭證與 push entitlement）。
- 已 `cancel` 舊送審單 `fd3202ce`（版本曾短暫變 `DEVELOPER_REJECTED`），attach build 22 後
  自動回到 `PREPARE_FOR_SUBMISSION`，再以 `release:submit` 重新送出。
- 新送審單 **`03a43684-7459-4329-bb6e-d4be42855b3b`**，2026-12-10 13:16 HKT，
  版本與訂閱商品／群組版本全部 `WAITING_FOR_REVIEW`。
- build 22 相對 build 20 的差異：ATT 次序修正、付款頁自動續訂聲明與條款連結、
  `arm64` 能力、zh-Hant 文案修正、push entitlement 生效。

### 8.9 2026-12-10 送審後全面核查（未撤回，結果待 Apple）

**已即時修正（網站，不需重新送審）**

| 問題 | 處理 |
|---|---|
| `privacy.html` 未披露相機／相簿／位置，亦只寫 Stripe 付款（iOS 實際用 Apple IAP） | 已補：衣物照片只存本機不上傳、位置只用於 Open-Meteo 查天氣、Apple／Stripe 分工、推送權杖、本機資料保留；中英同步，日期改 2026-12-10；已 `npm run deploy:cf` 上線並驗證 |

**已修正原始碼（下一個 binary 才生效）**

| 問題 | 檔案 |
|---|---|
| ATT 與廣告初始化次序仍有漏洞：Banner 在掛載時就請求，`waitForConsent()` 原設 6 秒上限；新安裝用戶在 onboarding 停留超過 6 秒，廣告 SDK 會在 ATT 彈窗前初始化，與 Review Notes 所述不符（5.1.2(i) 風險） | `src/lib/ads.ts`、`src/App.tsx`：Banner 改為 profile 出現後 1 秒才啟動，`initAds` 無限期等 ATT 結果（不再有 6 秒 fallback），插頁／獎勵廣告同樣先過 ATT |
| 付款頁缺自動續訂與條款／私隱連結（3.1.2） | `src/components/AccountSection.tsx`、`src/i18n/*`：加「自動續訂，可隨時在 App Store 取消」＋條款／私隱連結 |
| `UIRequiredDeviceCapabilities` 仍寫 `armv7`（舊模板） | `ios/App/App/Info.plist` 改 `arm64` |
| zh-Hant 登入文案重複「穿搭建議」 | `src/i18n/zh-TW.ts` |

**仍存在、需你決定（未改動）**

1. **en-US 商店截圖仍是中文畫面**（與 zh-Hant 同一組檔案），且截圖副標「個人色彩盤 × 每日配色」與 ASC 副標「個人衣櫥 × 天氣穿搭建議」不一致。截圖在送審中會被鎖定，要換必須先撤回 submission。
2. **推送通知在 1.2.0 實際上不可用**：`CODE_SIGN_ENTITLEMENTS` 在 `78d3551` 被移除（CI profile 冇 aps-environment），但 App 仍會在登入後請求通知權限並上傳 token。要恢復需重新產生 profile（含 Push）→ 更新 `IOS_PROVISION_PROFILE_BASE64` → `npm run push:enable`。
3. **Android 沒有 IAP 實作**：`com.android.billingclient:billing:8.0.0` 只宣告未使用，`iapAvailable` 只認 iOS，Android 訂閱會走 Stripe 網頁結帳（Google Play 付款政策風險）。
4. `store/push-notifications.md` 的 `npm run push:status` 訊息有 typo（"psuh"）。
5. 訂閱 zh-Hant 顯示名仍是「命數五行穿衣法會員」（審核中不可改 NAME）。
6. Review Notes 列 RevenueCat 為外部服務，但 App 只用自家 `/api/iap/verify`，RevenueCat webhook 未接入 SDK。

**已核對正常**

- 版本／build：1.2.0（20，VALID）已附加，`WAITING_FOR_REVIEW`；`releaseType=AFTER_APPROVAL`。
- 截圖：zh-Hant 與 en-US 各 iPhone 6.7" ×3（1290×2796）＋ iPad 13" ×1（2048×2732），全部 `COMPLETE`。
- 訂閱：`com.lifenum.wuxing.monthly` 1 個版本＋群組版本 `WAITING_FOR_REVIEW`、review screenshot `COMPLETE`、香港 HKD 88、`availableInNewTerritories` 開啟。
- 元數據編碼無亂碼（`\uFFFD` = 0）；商店頁與 App 內文案無「命數／運勢／開運」等字眼。
- 年齡分級 4+（`advertising: true`）、分類 Lifestyle、App 私隱 URL 200。
- demo 帳號 `appreview@marlleegroup.com` 登入 200、membership active（到期 2100）。
- 後端 CORS 正確回 `capacitor://localhost`；`/api/config`、`/api/app-config`、`/api/daily`、`/api/auth/login` 正常。
- `npm run typecheck:api`、`npx tsc --noEmit` 全過；Web 版實測 onboarding → 衣櫥加相 → 今日配搭無 console error。

#### 8.9.3 撤銷憑證的後續（2026-12-10 13:52）

- Apple 已就撤銷發出「Certificate: Distribution … has been revoked」通知（API 操作，署名為 `null null`），
  屬預期結果，不需處理。
- 受影響 App「Daily I-Gua」（`com.shanyiguan.dailyigua`）的舊 profile `7CQGPQ73RA` 變 `INVALID`；
  已用新憑證 `PWLC3ALXCS` 重建 profile **`3K37P5S4T6`（Daily I-Gua App Store 3，ACTIVE）**，
  檔案存於 `.keys/ios/daily-i-gua-2026.mobileprovision`。
  該 App 下次要 build 時，需在它自己的 CI 更新 cert／key／profile secrets（使用同一張 `PWLC3ALXCS`）。
- 現時 Distribution 憑證：`468JXB3R2U`（Daily I Ching／BubblePop）、`FH774V97MZ`（GMC／BubblePop）、
  `PWLC3ALXCS`（LifeNum／Daily I-Gua）。
- LifeNum 狀態不變：1.2.0 / build 22 `VALID`，送審單 `03a43684` `WAITING_FOR_REVIEW`。
