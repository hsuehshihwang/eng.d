# C1 字彙覆蓋報告（core-words v0.6）

產生日期：2026-12-09（台北時間 UTC+8）

## 1. 來源

- Oxford 5000 by CEFR level，C1 段落：https://www.oxfordlearnersdictionaries.com/external/pdf/wordlists/oxford-3000-5000/The_Oxford_5000_by_CEFR_level.pdf

## 2. 整理方式

- 用 `pdftotext -raw` 讀 PDF，去掉詞性和頁首頁尾，做法跟 B2 一樣。
- 英式拼法改成美式：aluminium → aluminum、councillor → councilor、counselling → counseling、counsellor → counselor、endeavour → endeavor、favourable → favorable、fibre → fiber、neighbouring → neighboring。
- non-profit 收成 nonprofit。e-commerce 有連字號，沒有收進來（字表只收純字母的字）。
- 已經在 layers.json 的字不重複加；基本字已在表裡的規則屈折變化（-s、-ed、-ing、-ly）算「已覆蓋」。
- **看起來像屈折變化、其實是獨立的字**，另外加成新字（16 個）：
  gathering（聚會）、odds（機率）、offering（供品）、outing（出遊）、proceeds（收益）、remains（遺跡；遺體）、ruling（裁決）、shipping（運輸）、streaming（串流）、reasoning（推理）、striking（顯著的）、costly（昂貴的）、mining（採礦）、backing（支持）、listing（列表）、standing（地位）。
- 仍當成屈折變化、沒有另外加的，例如：accordingly、accused、appealing、damaging、disturbing、encouraging、handling、integrated、overly、passing、presently、processing、pronounced、ranking、specialized、troubled、varied 等。

## 3. 覆蓋統計

| 項目 | 字數 |
|---|---|
| C1 來源字（整理後，不重複） | 1317 |
| 本來就在 layers.json | 109 |
| 屈折變化已覆蓋（未另加） | 19 |
| **新增 C1 字** | **1189** |

（1317 = 109 + 19 + 1189。1189 裡含上面 16 個獨立字。）
新字的標籤都是 `C1` 和 `c1-oxford5000`。

## 4. 各層字數（前 → 後）

| 層 | B2 版（v0.5） | C1 版（v0.6） | 新增 |
|---|---|---|---|
| 第0層 核心 | 405 | 405 | 0 |
| 第1層 | 1790 | 1986 | 196 |
| 第2層 | 1497 | 2087 | 590 |
| 第3層 | 390 | 730 | 340 |
| 第4層 | 27 | 90 | 63 |
| 合計 | 4109 | 5298 | 1189 |

最深只到第4層，沒有第5層（medieval、realm、solicitor 原本會到第5層，已改寫壓到第4層以內）。

## 5. 第0層

**沒有新增第0層的字。** 舊字的解釋、層、標籤、uses、forms 都沒有改。

## 6. 和「being」的衝突（重要）

B2 加了獨立字 being（生物，第2層）。檢查程式遇到一個字同時是「字表裡的字」和「別的字的變化」時，會優先當成字表裡的字。所以「Being efficient.」這種解釋，會被當成用到 being（生物），路徑裡就會多出不相關的「生物」這一步。

- 這次的做法：C1 新字的層一律算「最低可以成立的層」；另外把 22 個用到 being 的 C1 解釋改寫成 "How efficient something is." 這類說法，不再用 being。現在 C1 新字沒有任何一個用到 being（生物）。
- **舊字還有 7 個有這個問題（沒有改）**：disorder、exposure、initiative、leadership、obesity、patience、pride。建議之後改寫（例如 patience → "The ability to wait calmly."），或修改 check_layers.py，讓 -ing 形式優先對到原形。

## 7. 檢查

`python3 check_layers.py layers.json --fix` 跑完再跑一次 `python3 check_layers.py layers.json`：
definitions passing 4893/4893（第0層 405 個字沒有解釋），**ALL PASS，0 個錯誤**。

## 8. 效能（headless Chrome，手機尺寸 390×844，關掉快取，本機伺服器）

| 項目 | B2 版 | C1 版 |
|---|---|---|
| layers.json 大小 | 1.26 MB（gzip 約 212 KB） | 1.61 MB（gzip 約 274 KB） |
| index.html 載入到出現卡片 | 約 50–190 ms | 約 90–145 ms |
| index.html 切到第1層 | 約 430 ms（1790 張） | 約 460 ms（1986 張） |
| index.html 切到第2層 | 約 380 ms（1497 張） | 約 500 ms（2087 張） |
| flashcards.html 載入到「連續學習」可按 | 約 125–135 ms | 約 145–160 ms |
| 連續學習挑下一個目標（第1層範圍） | 約 23–38 ms | 約 35–54 ms（偶爾一次約 145 ms） |
| 連續學習挑下一個目標（全部範圍） | 約 27–51 ms | 約 37–45 ms |
| 學習路徑預覽（sophisticated 48 字、efficiency 32 字、vulnerability 5 字） | 約 10 ms | 約 6–14 ms |
| 🌳 拆解 | 4–48 ms | 2–46 ms |

- 學習路徑、拆解、連續學習（含自動接下一個目標）都正常，沒有 JavaScript 錯誤。
- C1 篩選按鈕和 flashcards 的 C1 標籤選項自動出現。
- 挑目標的時間比 B2 版多約 10–15 ms，切到最大的層約 0.5 秒，目前還算順。如果之後再加更多字（例如 Academic Word List），index.html 一次畫 2000 張以上卡片會開始變慢，可以考慮分頁或延遲載入。

## 9. 待潤飾的解釋

- 檢查程式不認得比較級，所以有些寫法不自然：shrink「To become more small.」、superior「…a more high position.」、accelerate「To go more fast…」。
- medieval「Of the time in history about five hundred to fifteen hundred years ago.」：年代說法簡化，不夠精確。
- solicitor：不能用 Britain / United Kingdom，現在只寫「A type of lawyer who gives legal advice…」。
- senator、congressional：用「the United States」帶過。
- accordance、behalf、meantime、sake、dispose、forth：只在片語裡用，中文裡標了片語（例如「on behalf of」），英文解釋比較抽象。
- trans、lesbian、sexuality、rape、abortion、suicide、genocide 等敏感字用中性、簡短的說法，可以再看看是否適合給孩子看。
- 很多 -ity / -ness 類名詞寫成「How X something is.」（efficiency、stability、relevance 等），意思對但比較單調。
- vice「Second in rank, under the president. Or a bad habit.」、yield、grave、pole、seal 等多義字只寫兩個意思。

## 10. 改動的檔案

- `core-words/layers.json`：新增 1189 個 C1 字、`C1` / `c1-oxford5000` 兩個標籤、meta 版本 0.6、來源。
- `core-words/index.html`：只改頁尾的來源文字（加上 C1），以目前 master 版本為基礎。
- `core-words/c1-coverage.md`：本報告。
- 沒有改 flashcards.html、wordtree.js、check_layers.py。
