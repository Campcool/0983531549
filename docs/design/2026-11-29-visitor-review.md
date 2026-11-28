# 潔淨坊訪客動線與服務閱讀審視

日期：2026-11-29（Asia/Taipei）。基準 main `6656ef6f8a6db63e3bc78e08db3e409fe5ec1f98`。

本輪協助第一次找清潔的訪客先辨認服務、看範圍與實拍，再帶著已看過的服務詢問；已聯絡的訪客能回到原對話補充需求。沿用暖白／深青、真實案場與現有 React/Vite，不新增營運價格、保證或虛構成果。

## 現況與取捨

| 位置 | 原碼／畫面證據 | 處理與驗收 |
|---|---|---|
| 服務頁共用導覽與手機 dock | 主要 CTA 帶 service，但共用入口沒有 service，跳到通用清單 | 同一公開 service slug 傳給 SiteHeader／ContactDock；三服務、相簿開啟／關閉與別名納入回歸 |
| 服務頁閱讀 | 純文字主標與兩個同等連結；照片在下段右側，沒有頁內導航 | 實拍與主張並排，明確主要整理入口；四個原生閱讀錨點與三服務切換 |
| 首頁服務詳細入口 | 三條服務頁文字連結，差異需逐頁閱讀 | 保留原入口標籤，補各服務既有內容摘要；六情境與四類服務仍可直接帶入詢問 |
| 已安排服務 | 原聯絡方式、現場檢查流程已有，缺具名後續入口 | 首頁新增原對話接續說明，三服務頁尾可直達，不新增改期條款或保證 |
| 費用段落 | 只有評估文字，下一個整理入口在準備區 | 費用後就近提供同服務詢問清單，仍依現況評估，不寫固定價格 |

## 真實候選比較

讀取 AI-skill main `6dd7137aaeaa4bcb4f677cfe3caffaa2ccaea14a` 的 UI/UX、整合及選材指引。實際執行既有資料庫搜尋：`local cleaning service trust --domain product -n 2`、`navigation deep link touch target --domain ux -n 4`。前者回傳 Home Services／Hyperlocal Services，是一般本地服務建議，非清潔專門研究；後者的觸控、間距與 deep link 建議依網站實際語意、公開 slug 及 reduced-motion 調整。不套訂閱價格、不換品牌色／繁中字型，沒有執行全站 design-system、Lighthouse 或自動設計評分。

比較同一裝潢服務的 intro／scope／cost／preparation、同一 720×450 原縮圖與相同目的連結。隔離 QA 只在忽略的 work/，不進公開產物。比較目標是首段理解、照片關係、主要詢問辨識與手機行動順序；基準片段重現既有布局，非整站逐像素複製。

| 版型 | 原碼來源與機制 | 渲染後判斷 |
|---|---|---|
| 現況片段 | 既有 service.jsx／service-pages.css | 純文字連結主次較接近，照片與主張分在兩段，手機圖片在較後面 |
| A：並排介紹＋明確詢問 | adamgiebl/new-bird-34，文字與圖示區分槽；改品牌、改真實 anchor，移除 hover 展開、位移與陰影 | 採用左右並排與主操作；手機先文字／主操作再照片。最終圖示換為既有 lucide ClipboardList，沒有重複「詢問」裝飾文字 |
| B：內容與行動分層框 | andrew-demchenk0/hungry-cobra-76 的 content-wrapper／footer-action 結構 | 手機圖與內距把主要操作推到較後面（375 iframe 約 697px opening），本輪不採用。不是因已有功能就直接否決 |

兩份 HTML/CSS 均實際讀取固定 Galaxy commit `adbd2adde0a299a3956ea288fb444ec01891ca41`：

- https://github.com/uiverse-io/galaxy/blob/adbd2adde0a299a3956ea288fb444ec01891ca41/Buttons/adamgiebl_new-bird-34.html
- https://github.com/uiverse-io/galaxy/blob/adbd2adde0a299a3956ea288fb444ec01891ca41/Cards/andrew-demchenk0_hungry-cobra-76.html

A 為局部片段改作，不是整套卡片匯入；B 僅供比較。MIT 全文與來源保存於隨公開產物的 `THIRD-PARTY-NOTICES.txt`。不包含付費素材或新的套件。

## 已完成與發布門禁

- 原正式站與本輪採用版均實際看過桌面畫面；基準／A／B 均看過 1280 與 375 iframe 畫面，B 另看 320；採用版服務看過 1280／375／320，首頁服務摘要另看 768 與鍵盤可見焦點。iframe 含捲軸，窄畫面可用寬可能少約 15px；不是實體手機，也不冒充精確頂層 viewport 或正式手機 dock 驗收。
- 真實頂層預覽操作服務頁「詢價預約」：服務為 renovation、地區空白；清單 top112.25px，header bottom88px。沒有提交或開啟 LINE。
- 本機 Node24.22.3；現成 pnpm11 的生命週期確認使 install 回非零，新增占位工作區檔已移除，未更改依賴政策或鎖檔。已下載的相依與可用 esbuild 足以執行 `npm run lint`、`npm run build`；兩者成功。CI 沿用 repo pnpm10.4.1／Node22，完整執行原門禁。
- 原素材門禁：12相簿／109原圖與縮圖、2影片原件及網頁版 SHA／faststart、CNAME、內部 noindex 通過；公開產物5HTML／5sitemap／5JSON-LD通過。
- 增加既有 browser harness 內的 visitor-journey-check：三服務所有共用入口、四錨點與頁首避讓、相簿狀態傳遞／清除／舊別名、三服務摘要、320／390／759／760／1079／1080、200%字體、鍵盤、原生無JS回讀。外部網站與訊息在測試中封鎖。
- 完整原回歸（複製成功／拒絕／過期結果／資料保留與事件隱私、相簿／篩選、兩片真播放與尾端跳轉）保留；PR與main需 Linux Chromium／Firefox及macOS WebKit全部成功。
- 發布以 main/push 的精確 head、build／webkit-media／實際 deploy job 判斷。PR成功及 skipped deploy 不等於發布。正式 deploy 仍下載同一 run artifact 執行 verify-live，新增授權通知核對；至少三分鐘後再作唯讀正式站連線及動線複查，結果記在本輪PR，避免為紀錄再次部署。

## 保留與未驗

- 不改個人 LINE／電話、19服務值、12相簿109照片／2影片、原前後配對、評論2026-09-11快照、服務地區與依需求報價；GA4 ID仍空，analytics／InquiryChecklist／inquiry.js均未改。沒有個資放進網址／事件／儲存，沒有正式訂單或 LINE 發訊。
- 管理頁與share原noindex保留，robots與DNS／Pages來源不調整。
- 歷史盤查記錄的舊 Cloudflare `Workers Builds: campcool-website` 失敗與 GitHub Pages 分開。11/29重新讀回本輪基準 main `6656ef6f` 的 check `140619178154` 為 success；本輪PR／新main的結果仍另讀回。本輪未查Cloudflare詳細log，不猜歷史失敗原因，也不沿用舊失敗宣稱目前仍失敗。
- 真機 iOS／Android／LINE webview、實際客服收件、Google商家／GSC／GA4後台、CrUX、排名、AI引用與成交成效未驗。
- 回退使用本輪 commit 的 revert 並跑既有門禁，不刪照片或改正式資料。最終 CI／SHA／發布／二次實連結果以本輪 PR 的讀回證據為準；本文件不預稱尚未執行的檢查已通過。


## 首輪CI失敗與回歸調整

PR run46164894097的Linux與macOS皆在新增無JS測試「點費用錨點後，立刻點回首屏CTA」逾時，log為目標不穩定；完整原流程及本輪JS動線在該尺寸此前已執行。未據此宣稱產品全通過，也未合併。測試調整為訪客看完費用後使用該段相鄰詢問連結，另在全新文件用鍵盤驗首屏CTA；保留無JS預設一般動態，不用force、停用平滑捲動或硬延遲繞過檢查。根因未經隔離實驗證明，不把此結果泛稱為瀏覽器缺陷。完整三引擎仍須重新通過。

第二輪run46165238885在相鄰CTA仍遇到一般動態下目標不穩定（兩引擎、WebKit到第二服務才失敗），所以不能把前一調整當成已解決。新增有上限的實際座標穩定觀測：原生錨點必須停止移動且落在header下方才操作，最多60次／50ms，未達條件仍失敗；不改產品動態或用固定長等待。最終三引擎結果另讀回。
