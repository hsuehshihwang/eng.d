# A2 覆蓋報告 A2 Coverage

日期：2026-12-09（Asia/Taipei）。起點：eng.d master 上的 `core-words/layers.json`（A1 版，第0層 405、第1層 1177）。

## 來源 Sources

- Cambridge English, A2 Key and A2 Key for Schools Vocabulary List（2025 年 8 月版）：https://www.cambridgeenglish.org/Images/506886-a2-key-2020-vocabulary-list.pdf
- Oxford 3000 by CEFR level（只取 A2 區段）：https://www.oxfordlearnersdictionaries.com/external/pdf/wordlists/oxford-3000-5000/The_Oxford_3000_by_CEFR_level.pdf

整理方式和 A1 相同：全部小寫、取原形、英式拼法改美式（aeroplane→airplane、behaviour→behavior、licence→license、kilogramme→kilogram…），片語動詞和多字詞拆成單字，人名、縮寫（CD、DVD、ID、PC、OK、a.m./p.m.）不收。-ing／-ed 形併回動詞（camping→camp、boiled→boil、skiing→ski…）。

A2 合併字表共 **1957** 個字：只在 A2 Key 1097，只在 Oxford A2 379，兩邊都有 481。（A2 Key 字表也包含很多 A1 字。）

| 狀態 | 字數 |
|---|---|
| 已在第0層 | 372 |
| 已在第1層 | 829 |
| 當作變化形已涵蓋（kinds、better、worried…） | 80 |
| **缺少 → 這次新增** | **676** |

## 每層字數 Counts per layer

| 層 | 之前 | 之後 | 新增 A2 字 |
|---|---|---|---|
| 第0層 | 405 | 405 | 0 |
| 第1層 | 1177 | 1348 | 177 |
| 第2層 | 0 | 454 | 448 |
| 第3層 | 0 | 46 | 46 |
| 第4層 | 0 | 5 | 5 |
| 合計 | 1582 | 2258 | 676 |

第1層除了新增的 177 個 A2 字，也少了 6 個改寫後升到第2層的 A1 字（見下）。新字都有標籤 `A2`，另加來源標籤 `a2-key`、`a2-oxford`，可以在頁面和單字卡用標籤篩選。

層數是自動算的：一個字的層 = 定義裡用到的字中最高的層 + 1。第3、4層是因為定義用了其他新的 A2 字，例如 palace 用到 queen（queen 用到 king），download 用到 file（file 用到 document）。

## 第0層新增 Layer-0 additions

**沒有新增。** 676 個 A2 字都能用比它低的層的字解釋，所以第0層維持 405 個。像 zero（"The number 0; nothing."）、billion（"A thousand millions."）、yet、either、neither、since 這類較抽象的字也都能寫出定義，所以放在第1–2層。

## 改寫的 A1 定義（現在可以用第1層的字）

| 字 | 舊（第1層） | 新 | 新層 |
|---|---|---|---|
| cow | A big animal that eats plants. It makes a white drink for us, and we can eat its meat. | An animal that eats grass and makes milk. We eat its meat. | 第2層 |
| dentist | A person whose work is to look after the small hard white things in your mouth. | A doctor who looks after your teeth. | 第2層 |
| dictionary | A thing that you read to learn what the things that people say are, and what they tell you. | A book that tells you what words mean and how to say them. | 第2層 |
| toilet | A small room, or a thing in it, for when your body has to send out food and drink. | The seat with water in a bathroom that you use when you need to go. Or the room that has it. | 第2層 |
| kilometer | A number to say how far it is. It is as far as a person walks in about ten minutes. | A thousand meters. | 第2層 |
| mile | A number to say how far it is. It is as far as a person walks in about ten and ten minutes. | A way to say how far it is: about one thousand six hundred meters. | 第2層 |

為了讓 dentist 可以寫 "teeth"，`check_layers.py` 的不規則變化表加了 teeth→tooth、mice→mouse 兩個，其他規則沒動。這個版本的 layers.json 要和新的 check_layers.py 一起用。

## 建議之後再潤飾的定義 Definitions to polish

這些字的意思比較抽象或有很多意思，定義能用，但不夠好或不夠完整：

| 字 | 層 | 目前的定義 |
|---|---|---|
| yet | 2 | Up to now; up to this time. We often use it with not, and in questions. |
| rather | 2 | Would like more. Or quite. |
| might | 2 | Maybe will. For example: maybe it will rain. |
| either | 2 | One or the other of two. Or "also", in a sentence with not. |
| per | 2 | For each. For example: ten dollars for each person. |
| spare | 2 | Extra; not used now. Free time is also called this. |
| according | 2 | As a person or a book says. |
| minus | 2 | Less; take away. Ten take away two is eight. |
| plus | 2 | And; added to. Two and two is four. |
| sale | 2 | When a shop sells things at a less high price. Or when a thing is sold. |
| pence | 2 | Small money; a hundred of them make a pound. |
| state | 2 | A part of a big country. Or how something is. |
| mineral | 2 | Something natural in the ground, like gold or salt. |
| chip | 2 | A very small piece of something. |
| figure | 2 | A number. Or the shape of a person. |
| set | 1 | A group of things that go together. Or to put something in a place, or to decide a time. |
| term | 2 | A part of the school year. Or a word for a special thing. |
| case | 2 | A box or bag to keep things in. Or one time that something happens. |
| deal | 2 | An agreement to buy or sell something. Or to do what is needed with a problem. |
| toilet | 2 | The seat with water in a bathroom that you use when you need to go. Or the room that has it. |
| mile | 2 | A way to say how far it is: about one thousand six hundred meters. |
| alright | 2 | Fine; good enough. |
| pity | 2 | A sad thing; a feeling of being sorry for a person. |
| anymore | 1 | Not now, as it was before. |
| rap | 2 | Music where people say the words fast to a strong sound. |
| jazz | 2 | A kind of music, often free and fast, with a strong feeling. |
| manner | 2 | The way you do something. Good ways to act with other people. |

另外，第4層的 castle、palace、download、upload、folder 定義鏈比較長。如果希望層數少一點，可以改寫成只用第1–2層的字。

## 檔案 Files

- `layers.json`：第0層 405、第1層 1348、第2層 454、第3層 46、第4層 5，共 2258 字；`check_layers.py layers.json --fix` 結果 ALL PASS（1853/1853 個定義通過，0 個錯誤）。
- `index.html`：分頁、顏色和圖例本來就會依照 layers.json 的層數自動產生，這次只更新頁尾的來源說明。已測試第0–4層分頁、A2 標籤篩選、點定義裡的字跳到對應的層，沒有錯誤。
- `flashcards.html`：沒有修改。測試過它可以讀新的 layers.json，「層」的選單會自動出現第2–4層。
- `check_layers.py`：加了 teeth、mice 兩個不規則變化。
