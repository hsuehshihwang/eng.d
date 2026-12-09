# B2 字彙覆蓋報告（core-words v0.5）

產生日期：2026-12-09（台北時間 UTC+8）

## 1. 來源

Cambridge 沒有官方的 B2 字彙表，所以 B2 用 Oxford 的 CEFR 分級表：

- Oxford 3000 by CEFR level，B2 段落：https://www.oxfordlearnersdictionaries.com/external/pdf/wordlists/oxford-3000-5000/The_Oxford_3000_by_CEFR_level.pdf
- Oxford 5000 by CEFR level，B2 段落（這份只列 Oxford 3000 以外的字）：https://www.oxfordlearnersdictionaries.com/external/pdf/wordlists/oxford-3000-5000/The_Oxford_5000_by_CEFR_level.pdf

## 2. 整理方式

- 用 `pdftotext -raw` 讀 PDF，去掉詞性（n. v. adj. adv. 等）、頁首頁尾。片語拆成單字。
- 英式拼法併成美式拼法（例如 -our → -or、-ise → -ize），跟 A1 到 B1 的做法一樣。
- 已經在 layers.json 的字不重複加。
- 規則的屈折變化（-s、-ed、-ing、-ly 等）如果基本字已經在表裡，就算「已覆蓋」，不另外加。
- **看起來像屈折變化、其實是獨立的字**，另外加成新字（共 18 個）：
  arms（武器）、being（生物）、means（方法）、found（創立）、rating（評分）、deadly（致命的）、finding（發現、研究結果）、
  housing（住房）、opening（開幕；空缺）、landing（降落）、lighting（照明）、nursing（護理）、programming（程式設計）、
  publishing（出版業）、trading（貿易）、electronics（電子產品）、timing（時機）、gaming（電玩）。
- 仍當成屈折變化（沒有另外加）的字，例如：worse / worst（bad）、weekly、monthly、commonly、deeply、limited、detailed、shocked、booking 等。booking 沒有另外加，因為舊字 reservation 的解釋裡用到 booking，加了會改到舊字。

## 3. 覆蓋統計

| 項目 | 字數 |
|---|---|
| B2 來源字（整理後，不重複） | 1426 |
| 　其中只在 Oxford 3000 B2 | 723 |
| 　其中只在 Oxford 5000 B2 | 699 |
| 　兩份都有 | 4 |
| 本來就在 layers.json | 495 |
| 屈折變化已覆蓋（未另加） | 55 |
| **新增 B2 字** | **876** |
| 　標籤 b2-oxford3000 | 379 |
| 　標籤 b2-oxford5000 | 497 |

新字的標籤都是 `B2`，再加 `b2-oxford3000` 或 `b2-oxford5000`。

## 4. 各層字數（前 → 後）

| 層 | B1 版（v0.4） | B2 版（v0.5） | 新增 |
|---|---|---|---|
| 第0層 核心 | 405 | 405 | 0 |
| 第1層 | 1587 | 1790 | 203 |
| 第2層 | 1033 | 1497 | 464 |
| 第3層 | 203 | 390 | 187 |
| 第4層 | 5 | 27 | 22 |
| 合計 | 3233 | 4109 | 876 |

最深只到第4層，沒有第5層。第4層的新字：asset、attachment、circuit、democratic、elegant、exotic、fortunate、genetic、literary、mosque、offensive、precious、racism、racist、remarkable、sophisticated、survivor、swear、temple、unfortunate、vaccinate、vaccination。

## 5. 第0層

**沒有新增第0層的字。** 所有 B2 字都可以用比較低層的字解釋。舊字的解釋、層、標籤都沒有改。

## 6. 檢查

`python3 check_layers.py layers.json --fix` 跑完再跑一次 `python3 check_layers.py layers.json`：
definitions passing 4109 − 405（第0層沒有解釋）= 3704/3704，**ALL PASS，0 個錯誤**。

## 7. 效能（headless Chrome，手機尺寸 390×844，關掉快取，本機伺服器）

| 項目 | B1 版 | B2 版 |
|---|---|---|
| layers.json 大小 | 1.01 MB（gzip 約 169 KB） | 1.27 MB（gzip 約 212 KB） |
| index.html 載入到出現卡片 | 約 140–190 ms | 約 120–145 ms |
| index.html 切到第1層（最多卡片的層） | 約 450 ms（1587 張） | 約 460 ms（1790 張） |
| flashcards.html 載入到「連續學習」可按 | 約 70–110 ms | 約 105–120 ms |
| 連續學習挑下一個目標（第1層範圍） | 約 17–25 ms | 約 22–35 ms |
| 連續學習挑下一個目標（全部範圍） | 約 18–24 ms | 約 27–31 ms |
| 學習路徑 #path=sophisticated 顯示預覽 | — | 約 10–30 ms（路徑 48 個字） |
| 🌳 拆解（樹狀圖） | 幾 ms | 4–50 ms |

- 學習路徑、拆解、連續學習（含自動接下一個目標）都正常，沒有 JavaScript 錯誤。
- B2 標籤的篩選按鈕、flashcards 的 B2 標籤選項都自動出現。
- 只有切到第1層要畫 1790 張卡片時約 0.5 秒，跟 B1 版差不多。

## 8. 待潤飾的解釋

因為檢查程式不認得比較級（older、longer、higher）、-ness 字、專有名詞，有些解釋寫得比較生硬：

- senior「More old, or more high in a job.」、junior「More young, or not as high in a job.」、extend「To make more long or more big.」、upwards「Toward a more high place.」：用了 more long / more old 這類不自然的說法。
- mosque：不能用 Muslim / Islam，現在寫「people of one religion pray, mostly in the Middle East」，不夠準確。
- ton / tonne：兩個解釋很像（ton 寫「about a thousand kilograms」）。
- whom「Who; the person that.」：文法字，簡單帶過。
- 只寫「Of + 名詞」的形容詞：graphic（Of pictures）、literary、genetic、democratic、technological、visual 等，可以多加一個例子。
- racism / racist、gay、sexy、hell、heaven 等比較敏感的字用中性說法。
- sophisticated 是第4層，路徑要學 48 個字，算長；可以考慮把它的解釋改成用更低層的字。
- being（生物）、found（創立）、means（方法）這類「像屈折變化」的獨立字，在別的字的解釋裡出現時，檢查程式可能把它當成這些新字，而不是 be / find / mean 的變化；目前層數都正確，但之後修改解釋時要注意。

## 9. 改動的檔案

- `core-words/layers.json`：新增 876 個 B2 字、`B2` / `b2-oxford3000` / `b2-oxford5000` 三個標籤、meta 版本 0.5、來源。
- `core-words/index.html`：只改頁尾的來源文字（加上 B2），以目前 master 版本為基礎。
- `core-words/b2-coverage.md`：本報告。
- 沒有改 flashcards.html、wordtree.js、check_layers.py。
