# A1 覆蓋提案 A1 Coverage Proposal

產生日期：2026-12-09（Asia/Taipei）。這是**提案**，沒有改動線上的 `layers.json`，也沒有 push 任何東西。

規則（照使用者最新指示）：只用第0層和第1層，沒有第2層。
- 真的無法用別的字解釋的 A1 字（數字、基本家人、核心身體部位、抽象的 way）→ 第0層，而且保持精簡。
- 其他所有缺的 A1 字 → 第1層，定義只用第0層的字（可以用本次新增的第0層字）。
- 定義如果需要第1層的字，就改寫成第0層的字；真的改不了才升第0層。結果：除了下面列出的 18 個字，沒有其他字需要升到第0層。

## 1. 來源 Sources

| 來源 | 用途 | URL |
|---|---|---|
| Cambridge English: Pre A1 Starters, A1 Movers and A2 Flyers Wordlists（2025 版） | Starters 和 Movers 的 A–Z 字表（**不用 Flyers**） | https://www.cambridgeenglish.org/Images/506166-starters-movers-flyers-word-list-2025.pdf |
| Cambridge English: Wordlists for exams from 2018 | 對照用（舊版） | https://www.cambridgeenglish.org/Images/wordlists-pre-a1-starters-a1-movers-and-a2-flyers.pdf |
| The Oxford 3000 by CEFR level（只取 A1 區段） | Oxford 3000 的 A1 字 | https://www.oxfordlearnersdictionaries.com/external/pdf/wordlists/oxford-3000-5000/The_Oxford_3000_by_CEFR_level.pdf |

原始 PDF 和轉成文字的檔案在 `/workspace/core-words/a1src/`；解析程式是 `a1_parse.py` 和 `a1_final.py`。

### 整理規則 Normalization

- 全部轉小寫，取原形。英式拼法轉美式（colour→color, favourite→favorite, centre→center, grey→gray, mum→mom, neighbour→neighbor, theatre→theater, programme→program, metre→meter, litre→liter, kilometre→kilometer）。
- 多字詞和連字號詞拆成單字（ice cream → ice + cream；go to bed → go + to + bed）。有斜線的寫法取第一個。括號、詞性（n, v, adj…）、數字都去掉。
- 加上去的整理：把 -ing 名詞併到動詞（dancing→dance, spelling→spell, skating→skate, shopping→shop, drawing→draw, painting→paint, cooking→cook, swimming→swim, fishing→fish, skateboarding→skateboard, beginning→begin）；blonde→blond；skates→skate；meatballs→meatball；noodles→noodle；called→call。只有複數的字保留（jeans, glasses, shorts, chips, fries）。
- 數字：Cambridge 的 A–Z 字表沒有逐字列數字，只在 Starters 說明 1–20，Movers 說明 21–100 和序數 1st–20th。我把這些數字字加進來，來源標成 Starters 或 Movers。Oxford 本身也列了許多數字字。
- 保留 days 和 months（monday…sunday, january…december）。
- 不算有 inflection 的字：glasses≠glass，shorts≠short，friendly≠friend，interested/interesting≠interest，surprised≠surprise。這些當成獨立的字去定義。

## 2. 總數 Summary

A1 合併字表共 **1156** 個字（S = Starters，M = Movers，O = Oxford 3000 A1）。

| 來源組合 | 字數 |
|---|---|
| O | 340 |
| S+O | 302 |
| M+O | 199 |
| M | 149 |
| S | 122 |
| S+M+O | 39 |
| S+M | 5 |
| **合計** | **1156** |

| 項目 | 字數 |
|---|---|
| 已在第0層（原有 387 字） | 337 |
| 已在第1層（原有 584 字） | 193 |
| 當作變化形已涵蓋（boots, hers, best, better, quickly, cannot…） | 15 |
| **已涵蓋合計** | **545** |
| 原本在「待決定」24 字裡（全部都在 A1 字表中） | 24 |
| 完全缺少 | 587 |
| 合計 | 1156 |

### 提案後的結果

| 層 | 原本 | 提案新增 | 提案後 |
|---|---|---|---|
| 第0層 | 387 | +18 | 405 |
| 第1層 | 584 | +593 | 1177 |
| 第2層 | 0 | 0（不用第2層） | 0 |
| 待決定 candidates | 24 | −24 | 0 |

新增的 18 個第0層字 = 缺少的數字字 10 個（three–ten, hundred, thousand）+ 24 個待決定字中的 8 個（two, mother, father, boy, girl, hair, neck, way）。
新增的 593 個第1層字 = 缺少的 577 個字 + 24 個待決定字中的 16 個。

## 3. 第0層新增 Layer-0 additions（18 個）

| 字 | 中文 | 分組 | 來源 | 原因 |
|---|---|---|---|---|
| two | 二 | Logic and Questions / Numbers 數字 | S+O | Number word. "one" is already core; "two" cannot be explained by other words. |
| three | 三 | Logic and Questions / Numbers 數字 | S+O | Number word. Needed to say 11-19 and the days and months. |
| four | 四 | Logic and Questions / Numbers 數字 | S+O | Number word. |
| five | 五 | Logic and Questions / Numbers 數字 | S+O | Number word. |
| six | 六 | Logic and Questions / Numbers 數字 | S+O | Number word. |
| seven | 七 | Logic and Questions / Numbers 數字 | S+O | Number word. |
| eight | 八 | Logic and Questions / Numbers 數字 | S+O | Number word. |
| nine | 九 | Logic and Questions / Numbers 數字 | S+O | Number word. |
| ten | 十 | Logic and Questions / Numbers 數字 | S+O | Number word. With "ten" every number 11-99 can be defined in layer 1 (eleven = ten and one; thirty = three tens). |
| hundred | 一百 | Logic and Questions / Numbers 數字 | M+O | Big number word. Cannot be built from 1-10 in a short, clear phrase. |
| thousand | 一千 | Logic and Questions / Numbers 數字 | O | Needed so that "million" can be defined (a thousand thousands). |
| mother | 母親、媽媽 | Categories / Living things | S+O | Basic family word. Cannot be explained without a circle. Needed to define brother, sister, son, daughter, grandmother, aunt and others. |
| father | 父親、爸爸 | Categories / Living things | S+O | Basic family word. Same reason as mother. |
| boy | 男孩 | Categories / Living things | S+O | Basic person word, with man/woman/child. Needed to define brother, son, boyfriend and others. |
| girl | 女孩 | Categories / Living things | S+O | Basic person word. Needed to define sister, daughter, girlfriend and others. |
| hair | 頭髮 | Categories / Body parts 身體部位 | S+O | Core body part. Used to define beard, blond, curly, lion, bear and others. |
| neck | 脖子 | Categories / Body parts 身體部位 | M | Core body part. Used to define scarf, giraffe, shoulder. |
| way | 方法、路 | Categories / Basic concepts | O | Abstract word: "a way to do something". Cannot be explained with simpler words. |

### 數字怎麼處理（只加 two–ten、hundred、thousand）

- eleven–nineteen：「The number ten and one.」…「The number ten and nine.」
- twenty：「The number ten and ten.」thirty–ninety：「The number that is three tens.」…
- 序數 third–twentieth：「The one that has two things before it.」…；first 和 second 原本就在第0層。
- million（第1層）：「A thousand thousands.」
- 月份和星期用數字定義：april =「The month of the year that has the number four.」；monday =「The day of the week that has the number one.」

## 4. 24 個待決定字 The 24 candidates

24 個全都出現在 A1 字表裡，所以 A1 支持把它們放進第0或第1層。按「無法用別的字解釋才進第0層」的規則：

| 字 | 去處 | 在哪個 A1 字表 | 理由 |
|---|---|---|---|
| brother | 第1層 | S+O | 可以用第0層字解釋：A boy or a man who has the same mother and father as you. |
| daughter | 第1層 | M+O | 可以用第0層字解釋：A girl or a woman who is the child of a mother and a father. |
| father | 第0層 | S+O | Basic family word. Same reason as mother. |
| mother | 第0層 | S+O | Basic family word. Cannot be explained without a circle. Needed to define brother, sister, son, daughter, grandmother, aunt and others. |
| sister | 第1層 | S+O | 可以用第0層字解釋：A girl or a woman who has the same mother and father as you. |
| son | 第1層 | M+O | 可以用第0層字解釋：A boy or a man who is the child of a mother and a father. |
| way | 第0層 | O | Abstract word: "a way to do something". Cannot be explained with simpler words. |
| bed | 第1層 | S+O | 可以用第0層字解釋：A soft thing in a room where you sleep. |
| boy | 第0層 | S+O | Basic person word, with man/woman/child. Needed to define brother, son, boyfriend and others. |
| girl | 第0層 | S+O | Basic person word. Needed to define sister, daughter, girlfriend and others. |
| hair | 第0層 | S+O | Core body part. Used to define beard, blond, curly, lion, bear and others. |
| neck | 第0層 | M | Core body part. Used to define scarf, giraffe, shoulder. |
| two | 第0層 | S+O | Number word. "one" is already core; "two" cannot be explained by other words. |
| must | 第1層 | M+O | 可以用第0層字解釋：You have to do it, and you cannot say no. |
| mean | 第1層 | M+O | 可以用第0層字解釋：To want to say or show something to a person. |
| into | 第1層 | M+O | 可以用第0層字解釋：Going from outside to inside of something. |
| both | 第1層 | M+O | 可以用第0層字解釋：The one and the other one, when there are two. |
| away | 第1層 | O | 可以用第0層字解釋：Not here; far from a place. |
| often | 第1層 | M+O | 可以用第0層字解釋：Many times, again and again. |
| own | 第1層 | O | 可以用第0層字解釋：That is yours, and no other person has it. |
| else | 第1層 | O | 可以用第0層字解釋：Another; not the same. |
| someone | 第1層 | M+O | 可以用第0層字解釋：A person, and you do not know which person. |
| funny | 第1層 | S+O | 可以用第0層字解釋：Something that makes you very happy when you hear it or see it. |
| car | 第1層 | S+M+O | 可以用第0層字解釋：A machine for the road that carries people. It has four round things on the ground. |

## 5. 第1層新增 Layer-1 additions（定義只用第0層字）

下面每個字的定義都過 `check_layers.py`（只用第0層的字加上正常的變化形）。S/M/O 表示來源。

| 字 | 中文 | 定義 | 來源 |
|---|---|---|---|
| ache | 痛（持續的痛） | A pain that stays in a part of your body for a long time. | M |
| action | 行動、動作 | Something that you do. | O |
| activity | 活動 | Something that you do because you like it, or that you do with other people. | O |
| actor | 男演員 | A man or a woman whose work is to be another person for other people to see. | O |
| actress | 女演員 | A woman whose work is to be another person for other people to see. | O |
| add | 加、增加 | To put one more thing with other things. Or to put numbers together. | S+O |
| address | 地址 | Where a person lives: the name of the road, the number of the house, and the place. | M+O |
| adult | 成人 | A person who is not a child; a man or a woman who is old enough to work. | O |
| advice | 建議 | What you tell a person to help that person choose. | O |
| afternoon | 下午 | The time of the day after the morning and before the night. | S+O |
| age | 年紀 | How many years old a person or a thing is. | M+O |
| ago | …以前 | Before now, by some days or years. | O |
| agree | 同意 | To think the same as another person, and say yes. | O |
| airport | 機場 | A big place where people go to get in a machine that goes in the air. | O |
| alien | 外星人、外國人 | A person or an animal from another world, not from our world. | S |
| along | 沿著 | Going on the side of something, from one end to the other end. | M |
| alphabet | 字母表 | All the small things that you write for reading, one after the other, from the first to the last. | S |
| amazing | 很棒的、驚人的 | Very, very good, and you did not think it can be so good. | O |
| anyone | 任何人 | A person, and it is the same which person. | O |
| apartment | 公寓 | A home that is one part of a big house, with other homes above and below it. | S+O |
| app | 應用程式 | Something that you use on a small machine that you hold in your hand, to do something or to play. | M |
| april | 四月 | The month of the year that has the number four. | O |
| area | 地區、區域 | A part of a place or of land. | O |
| armchair | 扶手椅 | A big soft thing that you sit on, with a part for each of your arms. | S |
| arrive | 到達 | To come to a place after you go. | O |
| artist | 藝術家 | A person whose work is to make nice things for people to look at. | O |
| asleep | 睡著的 | When you are sleeping, and your eyes are closed. | M |
| august | 八月 | The month of the year that has the number eight. | O |
| aunt | 阿姨、姑姑 | A woman who is the child of the same mother and father as your mother or father. | M+O |
| autumn | 秋天 | The time of the year after the hot time and before the cold time. | O |
| away | 離開、在遠處 | Not here; far from a place. | O |
| badminton | 羽毛球 | You play it with a small light thing and a thin tool that you hold. You hit it up in the air to a person on the other side. | S |
| balcony | 陽台 | A small flat place outside a house, high up, where you can stand and sit. | M |
| balloon | 氣球 | A thin round thing with air in it. It is light and goes up. | S |
| banana | 香蕉 | A long yellow fruit with a soft inside. | S+O |
| bank | 銀行 | A place where people keep money, or get money. | O |
| bar | 酒吧；條 | A place where people go to drink and talk. | O |
| baseball | 棒球 | A play with two groups. One person throws a small hard round thing, and another person hits it with a long thin thing made of wood, and runs. | S |
| basement | 地下室 | The room or rooms of a house that are under the ground. | M |
| basketball | 籃球 | A play with two groups. People throw a big round thing in a high round hole, to get points. | S |
| bat | 球棒；蝙蝠 | A long thing made of wood that you hold to hit something in a play. Or a small animal that goes in the air in the night. | S+M |
| bathroom | 浴室 | A room where you wash your body. | S+O |
| beach | 海灘 | Land by the sea, with sand, where people play and sit. | S+O |
| bean | 豆子 | A small hard thing from a plant that you cook and eat. | S |
| bear | 熊 | A very big strong animal with thick hair. Some are brown and some are white. | S |
| beard | 鬍子 | The hair on the face of a man, under his mouth. | M |
| bed | 床 | A soft thing in a room where you sleep. | S+O |
| bedroom | 臥室 | A room where you sleep. | S+O |
| beer | 啤酒 | A yellow drink that is not for children, made from plants. | O |
| begin | 開始 | To start. | O |
| behind | 在…後面 | At the back of something; in the back, not in front. | S+O |
| bicycle | 腳踏車 | A thing with two round parts under it. You sit on it and move your feet to make it go. | O |
| bike | 腳踏車 | A thing with two round parts under it. You sit on it and move your feet to make it go. | S+O |
| bill | 帳單 | A paper that tells you how much money you have to give. | O |
| birthday | 生日 | The day each year that is the same as the day when you came out of your mother. | S+O |
| blanket | 毯子 | A big soft thing that you put on you to be warm when you sleep. | M |
| blog | 部落格 | Things that a person writes on a machine for other people to read. | O |
| blond | 金髮的 | Yellow-white, like the hair of some people. | M+O |
| bookcase | 書櫃 | A big thing with many flat parts, where you keep things that you read. | S |
| bookshop | 書店 | A place where people buy things that they read. | S |
| bored | 無聊的 | Not happy because there is nothing new or nice to do. | O |
| boring | 無聊的、乏味的 | Not nice, and it makes you tired because it is not new. | M+O |
| born | 出生 | When a baby comes out of the body of a mother and starts to live. | O |
| both | 兩者都 | The one and the other one, when there are two. | M+O |
| bounce | 彈跳 | To hit the ground or a hard thing and go back up fast. | S |
| bowl | 碗 | A deep round thing that you put food in. | M |
| boyfriend | 男朋友 | A boy or a man that a girl or a woman loves and goes out with. | O |
| brave | 勇敢的 | Not afraid when something is bad or hard. | M |
| breakfast | 早餐 | The food that you eat in the morning. | S+O |
| brilliant | 很棒的、聰明的 | Very, very good. | M |
| brother | 兄弟 | A boy or a man who has the same mother and father as you. | S+O |
| burger | 漢堡 | A food made from meat, round and flat, that you eat between two soft round parts. | S |
| bus | 公車 | A big machine for the road that carries many people. | S+M+O |
| busy | 忙碌的 | Having much to do, so you have no time. | M+O |
| bye | 再見 | What you say to a person when you go. | S+O |
| cafe | 咖啡館 | A small place where people go to drink and eat a little. | O |
| café | 咖啡館 | A small place where people go to drink and eat a little. | M |
| cage | 籠子 | A thing made of thin metal lines, where you keep an animal. | M |
| call | 叫、打電話；稱為 | To say something to a person who is far, so that the person comes or hears you. Or to give a name. | M+O |
| candy | 糖果 | A small sweet food. | S |
| cap | 帽子（鴨舌帽） | Clothes for your head, soft, with a hard part in front. | S |
| capital | 首都 | The place in a land where the people who decide for the land work and live. | O |
| car | 汽車 | A machine for the road that carries people. It has four round things on the ground. | S+M+O |
| career | 職業生涯 | The work that a person does for many years. | O |
| careful | 小心的 | Thinking about what you do, so nothing bad happens. | M |
| carefully | 小心地 | Doing it while you think about what you do, so nothing bad happens. | M |
| carrot | 紅蘿蔔 | A long, thin food that is red-yellow and grows in the ground. | S+O |
| catch | 接住、抓住 | To take and hold something that is moving. | S+M |
| cent | 分（錢） | One of a hundred small parts of the money in some lands. | O |
| center | 中心 | The middle of something. | M+O |
| century | 世紀 | A hundred years. | O |
| chair | 椅子 | A thing with a back that you sit on. It has four legs. | S+O |
| chart | 圖表 | A paper with lines or numbers that shows many things. | O |
| check | 檢查 | To look at something to see if it is right or good. | O |
| chicken | 雞、雞肉 | An animal that people keep for food, and the meat of this animal. | S+O |
| chips | 薯條、洋芋片 | Long thin hot food from a plant that grows in the ground, that you eat with other food. | S |
| chocolate | 巧克力 | A sweet brown food that you eat or drink. | S+O |
| cinema | 電影院 | A place where many people sit in the dark, to look and listen to what is on a big flat thing in front. | M+O |
| circus | 馬戲團 | A group of people and animals who go to many places and do things that people like to look at. | M |
| city | 城市 | A very big place where many people live and work. | M+O |
| clap | 拍手 | To hit your hands together fast, when you are happy. | S |
| class | 班級、課 | A group of children who learn together. | S+O |
| classmate | 同學 | A child who learns with you in the same group. | S |
| classroom | 教室 | A room where a group of children learn. | S+O |
| clever | 聰明的 | Learning and thinking very fast and well. | M |
| climb | 爬 | To go up something with your hands and feet. | M+O |
| cloudy | 多雲的 | With many clouds in the sky. | M |
| clown | 小丑 | A person with a red nose and big clothes who makes children very happy. | M |
| club | 社團、俱樂部 | A group of people who meet to do something that they like. | O |
| coconut | 椰子 | A very big hard brown fruit. Inside it is white and has sweet water. | S |
| coffee | 咖啡 | A hot brown drink that is a little bitter. | M+O |
| college | 大學、學院 | A place where people learn after they are children. | O |
| comic | 漫畫；好笑的 | Paper that you read, with many small things that show people and what they say. | M |
| compare | 比較 | To look at two things to see what is the same and what is different. | O |
| computer | 電腦 | A machine that you use to write, to find things, and to do work. | S+O |
| concert | 音樂會 | When people make nice things to hear for many people who come to listen. | O |
| conversation | 對話 | When two people talk with each other. | O |
| cool | 涼爽的；很酷的 | A little cold, and nice. Or very good. | S+O |
| correct | 正確的 | Right; not wrong. | S+O |
| cost | 花費；價錢 | How much money you have to give for something. | O |
| could | 能（can 的過去式） | It is like can, but for a time before now, or for something that maybe will not happen. | M+O |
| count | 數數 | To say the numbers one after the other, to find how many. | S |
| countryside | 鄉下 | Land with few people and many plants, far from big places where people live. | M |
| course | 課程 | Many times that you learn about one thing. | O |
| cousin | 堂（表）兄弟姊妹 | A child whose mother or father has the same mother and father as your mother or father. | S+O |
| crayon | 蠟筆 | A small soft thing, long and thin, that you hold to make lines of red, blue or other kinds on paper. | S |
| cream | 奶油、乳霜 | A thick, soft, white food that comes from the white drink of an animal. | S+O |
| create | 創造 | To make something new. | O |
| crocodile | 鱷魚 | A long animal with a hard skin. It lives in water. It has a very big mouth, and it is bad for people. | S |
| cross | 十字；越過 | A thing made with two lines that go across each other. Or to go from one side to the other. | S |
| culture | 文化 | How a group of people live, and what they do and believe. | O |
| cupboard | 櫥櫃 | A big thing in a room with parts that you open and close, where you keep things. | S |
| curly | 捲曲的 | Not straight; going around and around, like the hair of some people. | M |
| customer | 顧客 | A person who buys things at a place where people sell things. | O |
| dad | 爸爸 | A name for a father that children say. | S+O |
| dance | 跳舞 | To move your body and feet in nice ways, with other people or with no one, because you are happy. | M+O |
| dancer | 舞者 | A person whose work is to move the body in nice ways for people to see. | O |
| dangerous | 危險的 | Not safe; it can hurt you. | M+O |
| date | 日期 | The number of a day in a month, with the name of the month. | O |
| daughter | 女兒 | A girl or a woman who is the child of a mother and a father. | M+O |
| december | 十二月 | The last month of the year. | O |
| delicious | 美味的 | Very good to eat or drink. | O |
| dentist | 牙醫 | A person whose work is to look after the small hard white things in your mouth. | M |
| describe | 描述 | To say what a person or a thing is like. | O |
| description | 描述 | What you say or write to tell what a person or a thing is like. | O |
| desk | 書桌 | A big flat thing with legs, where you sit and work or write. | S+O |
| dialogue | 對話 | A talk between two people, that you read or hear. | O |
| dictionary | 字典 | A thing that you read to learn what the things that people say are, and what they tell you. | O |
| diet | 飲食；節食 | The kinds of food that a person eats. Or to eat less food to become thin. | O |
| difference | 差別 | How two things are not the same. | M+O |
| dining | 用餐 | Eating a big hot food in a room, with other people. | S |
| dinner | 晚餐 | The big food that you eat at the end of the day. | S+O |
| discuss | 討論 | To talk with other people about something, and tell what you think. | O |
| dish | 盤子；菜餚 | A flat or deep round thing that you put food on. Or food that is made in one way. | O |
| doctor | 醫生 | A person whose work is to help people who are not well. | M+O |
| doll | 洋娃娃 | A thing like a small person that a child plays with. | S |
| dollar | 元（美元） | The money of a very big land and of some other lands. | O |
| dolphin | 海豚 | An animal that lives in the sea and moves very fast in the water. People like it. | M |
| donkey | 驢子 | An animal with long ears that carries things for people. | S |
| double | 兩倍的 | Two times as much. | S |
| downstairs | 樓下 | On the part of a house that is near the ground, or to that part. | M+O |
| draw | 畫 | To make lines on paper with a thin tool to show something. | S+O |
| dream | 夢；夢想 | What you see in your head when you sleep. Or something you want very much. | M |
| drive | 開車 | To make a machine for the road go, and say where it goes. | S+M+O |
| driver | 駕駛 | A person who makes a machine for the road go. | M+O |
| duck | 鴨子 | An animal with two legs and a flat mouth, that lives near water and can go in the air. | S |
| earache | 耳朵痛 | A pain in your ear. | M |
| eighteen | 十八 | The number ten and eight. | S+O |
| eighteenth | 第十八 | The one that has ten and seven things before it. | M |
| eighth | 第八 | The one that has seven things before it. | M |
| eighty | 八十 | The number that is eight tens. | M+O |
| elephant | 大象 | A very, very big animal with a very long nose. | S+O |
| elevator | 電梯 | A small room that goes up and down in a high house to carry people. | M |
| eleven | 十一 | The number ten and one. | S+O |
| eleventh | 第十一 | The one that has ten things before it. | M |
| else | 其他的 | Another; not the same. | O |
| email | 電子郵件 | Things that you write and send to a person with a machine, very fast. | M+O |
| enjoy | 享受、喜歡 | To like something, and be happy when you do it. | S+O |
| eraser | 橡皮擦 | A small soft thing that you move on paper so that what you wrote is not there. | S |
| euro | 歐元 | The money of many lands in one big part of the world. | O |
| evening | 傍晚、晚上 | The part of the day before the night, when the day is ending. | S+O |
| everybody | 每個人 | All people. | O |
| everyone | 每個人 | All people. | M+O |
| everything | 每件事物 | All things. | M+O |
| exam | 考試 | A time when you have to show what you know by writing or saying things that people ask you. | O |
| excited | 興奮的 | Very happy and feeling that you cannot wait for something. | O |
| exciting | 令人興奮的 | Very good, and it makes you very happy and want more. | M+O |
| excuse | 對不起、借過（excuse me） | What you say before you ask a person something, or when you want a person to move. | M |
| exercise | 運動；練習 | To move your body to be strong. Or a thing that you do to learn. | O |
| expensive | 昂貴的 | That you have to give much money for. | O |
| extra | 額外的 | More than what you need or have. | O |
| fair | 公平的 | Right for all people; the same for each person. | M |
| famous | 有名的 | That many people know. | M+O |
| fantastic | 太棒了 | Very, very good. | S+O |
| farmer | 農夫 | A person whose work is to grow plants and keep animals for food. | M+O |
| favorite | 最喜歡的 | The one that you like more than all the others. | S+O |
| february | 二月 | The month of the year that has the number two. | O |
| feed | 餵 | To give food to a person or an animal. | M |
| festival | 節慶 | A time when many people come together to be happy, to eat and to play. | O |
| fifteen | 十五 | The number ten and five. | S+O |
| fifteenth | 第十五 | The one that has ten and four things before it. | M |
| fifth | 第五 | The one that has four things before it. | M+O |
| fifty | 五十 | The number that is five tens. | M+O |
| fill | 裝滿 | To put things in something so no more can go in. | O |
| film | 電影 | Moving things that you look at, with people in them, that tell what happens. | M+O |
| final | 最後的 | The last. | O |
| fine | 好的；罰款 | Good; well. Or money that you have to give because you did something bad. | M+O |
| finish | 完成 | To come to the end of something. | O |
| fix | 修理 | To make something that is not good again. | M |
| follow | 跟隨 | To go after a person or a thing. | O |
| football | 足球 | A play with two groups. People use their feet to move a big round thing to the other side. | S+O |
| forest | 森林 | A very big place with many trees. | M |
| forty | 四十 | The number that is four tens. | M+O |
| fourteen | 十四 | The number ten and four. | S+O |
| fourteenth | 第十四 | The one that has ten and three things before it. | M |
| fourth | 第四 | The one that has three things before it. | M+O |
| friday | 星期五 | The day of the week that has the number five. | M+O |
| friendly | 友善的 | Nice and good to other people, like a person who loves you. | O |
| fries | 薯條 | Long thin hot food from a plant that grows in the ground, that you eat with other food. | S |
| frightened | 害怕的 | Feeling that something bad can happen to you. | M |
| frog | 青蛙 | A small green animal that lives near water and jumps with its long back legs. | S |
| fun | 好玩、樂趣 | What you feel when you like what you do, and you are happy. | S+O |
| funfair | 遊樂場 | A place outside where you give money to play on big things that move. | M |
| funny | 好笑的 | Something that makes you very happy when you hear it or see it. | S+O |
| game | 遊戲 | Something that people play together, with things that you have to do and things that you cannot do. | S+O |
| geography | 地理 | What people learn about the land, the seas, and where things are in the world. | O |
| giraffe | 長頸鹿 | A very tall animal with a very long neck and a yellow body with brown parts. | S |
| girlfriend | 女朋友 | A girl or a woman that a boy or a man loves and goes out with. | O |
| glasses | 眼鏡 | Two round flat things that you wear in front of your eyes to see better. | S |
| goal | 球門；目標 | The place where you put a round thing to get a point. Or something you want to do. | M |
| granddaughter | 孫女 | A girl whose mother or father is your child. | M |
| grandfather | 祖父、外公 | The father of your mother or father. | S+O |
| grandma | 奶奶、外婆 | The mother of your mother or father. | S |
| grandmother | 祖母、外婆 | The mother of your mother or father. | S+O |
| grandpa | 爺爺、外公 | The father of your mother or father. | S |
| grandparent | 祖父母 | The mother or the father of your mother or father. | M+O |
| grandson | 孫子 | A boy whose mother or father is your child. | M |
| grape | 葡萄 | A small round fruit that grows in big groups. It is green or dark. | S |
| guess | 猜 | To say what you think is right, when you do not know. | O |
| guitar | 吉他 | A big thing made of wood with six thin lines on it. You use your fingers to make nice things to hear. | S+O |
| gym | 健身房 | A big room with things that help you make your body strong. | O |
| half | 一半 | One of two same parts of a thing. | O |
| hall | 大廳、走廊 | A long room inside a house that goes to other rooms. Or a big room for many people. | S |
| handbag | 手提包 | A thing that a woman carries in her hand, to put small things in. | S |
| headache | 頭痛 | A pain in your head. | M |
| health | 健康 | How well your body is. | O |
| helicopter | 直升機 | A machine that goes in the air. It has a big thing on top that goes around fast. | S |
| helmet | 安全帽 | A hard thing that you wear on your head so it does not get hurt. | M |
| hey | 嘿 | What you say to make a person look at you, or when you meet a person that you know. | O |
| hi | 嗨 | What you say when you meet a person. | S+O |
| hide | 躲藏 | To put a person or a thing where no one can see it. | M |
| him | 他（受格） | The boy or man that we talk about, when he is not the one who does it. | S+O |
| hippo | 河馬 | A very big animal with a big mouth that lives in water in some lands. | S |
| hobby | 嗜好 | Something that you like to do when you are not working. | S+O |
| hockey | 曲棍球 | A play with two groups. People use long thin things to hit a small thing to the other side. | S |
| holiday | 假期 | A time when you do not work; you go to a nice place or stay at home, and you do what you like. | M+O |
| homework | 家庭作業 | Work that you have to do at home, to learn what you did in a group of children. | M+O |
| hooray | 萬歲 | What you say when you are very happy. | S |
| hop | 單腳跳 | To jump on one foot, or to jump with small jumps. | M |
| hotel | 旅館 | A big house where people give money to sleep for some days. | O |
| however | 然而 | But; what you say to show something different from what you said before. | O |
| huge | 巨大的 | Very, very big. | M |
| hungry | 餓的 | Wanting to eat food. | M+O |
| husband | 丈夫 | A man who lives with a woman, and they love each other and want to be together always. | O |
| imagine | 想像 | To see something in your head that is not there. | O |
| improve | 改善 | To become better, or to make something better. | O |
| include | 包括 | To have something as one part of it. | O |
| information | 資訊 | What you know or can learn about something. | O |
| interested | 感興趣的 | Wanting to know more about something. | O |
| interesting | 有趣的 | Making you want to know more. | O |
| internet | 網際網路 | A thing that puts machines together in all the world, so people can find things and talk. | M+O |
| interview | 面試；訪問 | When a person asks another person many things, to learn about that person. | O |
| into | 進入…裡 | Going from outside to inside of something. | M+O |
| introduce | 介紹 | To tell people the name of a person they do not know. | O |
| invite | 邀請 | To ask a person to come to something. | M |
| jacket | 夾克 | Clothes for the top of the body, that you put on other clothes. | S+O |
| january | 一月 | The first month of the year. | O |
| jeans | 牛仔褲 | Strong blue clothes for the legs. | S+O |
| jellyfish | 水母 | A soft animal in the sea, like a thin round thing that you can see through. It can hurt you. | S |
| job | 工作 | The work that a person does to get money. | O |
| juice | 果汁 | A drink that you make from fruit. | S+O |
| july | 七月 | The month of the year that has the number seven. | O |
| june | 六月 | The month of the year that has the number six. | O |
| jungle | 叢林 | A big, hot place with very many trees and plants, and many animals. | M |
| just | 剛剛；只是 | Only. Or a very short time before now. | O |
| kangaroo | 袋鼠 | A big animal that jumps on its two strong back legs. The mother keeps her baby in a place on her body. | M |
| keyboard | 鍵盤 | A flat thing with many small parts that you hit with your fingers, to write with a machine. | S |
| kid | 小孩 | A child. | S |
| kilometer | 公里 | A number to say how far it is. It is as far as a person walks in about ten minutes. | O |
| kitchen | 廚房 | A room where you make food. | S+O |
| kite | 風箏 | A light thing that goes up in the air with a long line, when the wind comes. | S |
| kitten | 小貓 | A very young small animal that people keep at home. | M |
| kiwi | 奇異果 | A small round fruit with a brown skin and a green inside. | S |
| lake | 湖 | A big water with land all around it. | M |
| lamp | 燈 | A thing that gives light, that you put in a room. | S |
| laptop | 筆記型電腦 | A machine that you use to write and find things, that you can carry and open. | M |
| large | 大的 | Big. | O |
| later | 稍後 | After now; at a time after this. | O |
| lemon | 檸檬 | A yellow fruit that is not sweet. | S |
| lemonade | 檸檬汁 | A sweet cold drink that is made from a yellow fruit that is not sweet. | S |
| lesson | 一堂課 | A time when a person helps people to learn something. | S+O |
| life | 生命、生活 | The time that you live. | O |
| lime | 萊姆 | A small green fruit that is not sweet. | S |
| lion | 獅子 | A big strong animal that eats meat. The one that is like a man has much hair around its head. | M+O |
| lizard | 蜥蜴 | A small animal with four short legs and a long body, that goes on the ground and likes the sun. | S |
| local | 當地的 | Near you; in the place where you live. | O |
| lorry | 卡車（英） | A very big machine for the road that carries heavy things. | S |
| lose | 遺失；輸 | To not have something that you had before, and not know where it is. Or to not get points in a play. | M+O |
| lot | 很多 | A big number of things, or much of something. | S+O |
| lots | 很多 | Very many; very much. | S |
| lunch | 午餐 | The food that you eat in the middle of the day. | S+O |
| magazine | 雜誌 | A thing that you read, with many kinds of things in it, that comes out each week or each month. | O |
| main | 主要的 | The biggest or the most needed of all. | O |
| mango | 芒果 | A big sweet fruit with a yellow inside, from hot lands. | S |
| march | 三月 | The month of the year that has the number three. | O |
| mat | 墊子 | A flat soft thing that you put on the ground to sit or stand on. | S |
| matter | 事情；有關係 | What is wrong. Or to be something that you think about because it is needed. | M |
| mean | 意思是；打算 | To want to say or show something to a person. | M+O |
| meaning | 意思 | What you want to say, or what a thing says to you. | O |
| meatball | 肉丸 | A small round food made of meat. | S |
| member | 成員 | A person who is one of the people in a group. | O |
| menu | 菜單 | A paper that tells what food you can get at a place where people eat. | O |
| message | 訊息 | Things that you say or write for a person who is not near you. | M+O |
| meter | 公尺 | A number to say how long or how high something is. A tall man is a little less than two times this high. | O |
| midnight | 午夜 | The middle of the night. | O |
| mile | 英里 | A number to say how far it is. It is as far as a person walks in about ten and ten minutes. | O |
| milkshake | 奶昔 | A cold sweet drink made from the white drink of an animal. | M |
| million | 百萬 | A thousand thousands. | O |
| mirror | 鏡子 | A flat thing where you can see your face. | S |
| miss | 想念；錯過 | To not get something that you wanted to get. Or to be sad because a person is not with you. | O |
| mistake | 錯誤 | Something that you do that is wrong. | M+O |
| model | 模型；模特兒 | A small thing that looks like a big thing. Or a person whose work is to wear clothes for people to see. | M+O |
| modern | 現代的 | New; like things that people make now. | O |
| mom | 媽媽 | A name for a mother that children say. | S+O |
| moment | 片刻 | A very short time. | O |
| monday | 星期一 | The day of the week that has the number one. | M+O |
| monster | 怪物 | A big bad animal that does not live in our world, that makes people afraid. | S |
| motorbike | 摩托車 | A thing with two round parts under it and a machine that makes it go fast. You sit on it. | S |
| mouse | 老鼠；滑鼠 | A very small animal, with a thin long part at its back, that lives in houses. | S+O |
| moustache | 小鬍子 | The hair on the face of a man, above his mouth. | M |
| movie | 電影 | Moving things that you look at, with people in them, that tell what happens. | M+O |
| museum | 博物館 | A big house where people go to look at old things or things that are very good. | O |
| must | 必須 | You have to do it, and you cannot say no. | M+O |
| naughty | 頑皮的 | A child who does bad things and does not do what people say. | M |
| negative | 負面的；否定的 | Not good, or saying no. | O |
| neighbor | 鄰居 | A person who lives near you. | O |
| newspaper | 報紙 | Paper that you read, with what happened in the day, that comes out each day. | O |
| nineteen | 十九 | The number ten and nine. | S+O |
| nineteenth | 第十九 | The one that has ten and eight things before it. | M |
| ninety | 九十 | The number that is nine tens. | M+O |
| ninth | 第九 | The one that has eight things before it. | M |
| nobody | 沒有人 | No person. | O |
| noodle | 麵條 | A long thin food that you eat hot in water, that comes from a plant. | M |
| november | 十一月 | The month of the year that has the number ten and one. | O |
| nurse | 護理師 | A person whose work is to look after people who are not well, in a big house for them. | M+O |
| object | 物體 | A thing that you can see and touch. | O |
| october | 十月 | The month of the year that has the number ten. | O |
| often | 常常 | Many times, again and again. | M+O |
| oh | 喔 | What you say when you hear something new. | S+O |
| once | 一次；曾經 | One time. Or at a time before now. | O |
| onion | 洋蔥 | A round food that grows in the ground. It makes your eyes have water when you cut it. | S+O |
| online | 線上的 | With a machine that is put together with the machines of all the world, so you can find things. | O |
| own | 自己的 | That is yours, and no other person has it. | O |
| pair | 一雙、一對 | Two things that go together. | M+O |
| pancake | 鬆餅 | A thin flat round food that you cook on something hot, and eat with sweet things. | M |
| panda | 貓熊 | A big animal with black and white hair, that lives in a big land far from here. It eats plants. | M |
| paragraph | 段落 | Many lines that you write together about one thing, as one part of a big thing that you read. | O |
| pardon | 請再說一次 | What you say when you did not hear and you want a person to say it again. | S |
| parent | 父母 | A mother or a father. | M+O |
| park | 公園 | A big place with trees and plants where people go to walk and play. | S+M+O |
| parrot | 鸚鵡 | A big animal that can go in the air, red or green, with a hard mouth. It can say what people say. | M |
| partner | 夥伴；伴侶 | A person that you do something with, or that you live with and love. | O |
| party | 派對 | When people come together to eat, drink and be happy. | M+O |
| passport | 護照 | A small paper thing that tells who you are, that you need to go to other lands. | O |
| pasta | 義大利麵 | A food, long or short, that you cook in hot water and eat with other food. | M |
| pay | 付錢 | To give money for something. | O |
| pea | 豌豆 | A very small round green food. Many grow together. | S |
| pear | 梨子 | A sweet fruit, green or yellow, that is big at the bottom and thin at the top. | S |
| penguin | 企鵝 | An animal with black and white skin that cannot go in the air. It lives in very cold places and moves fast in the sea. | M |
| pepper | 胡椒；甜椒 | A hot, dark food that you put on other food to make it hot. Or a big red or green food that grows on a plant. | O |
| perfect | 完美的 | So good that nothing is wrong. | O |
| period | 一段時間 | A time of some days or years. | O |
| personal | 個人的 | Of one person only; not for other people. | O |
| pet | 寵物 | An animal that you keep at home and love. | S |
| phone | 電話 | A small thing that you hold, to talk with a person who is far. | S+O |
| photo | 照片 | A thing that shows how a person or a place looks, that you make with a small machine. | S+O |
| photograph | 照片 | A thing that shows how a person or a place looks, that you make with a small machine. | O |
| phrase | 片語 | A small group of things that you say, that tell one thing. | O |
| piano | 鋼琴 | A big thing with many white and black parts that you hit with your fingers to make nice things to hear. | S+O |
| pick | 挑選；採 | To choose one. Or to take a fruit from a plant. | S |
| picnic | 野餐 | When you take food with you and eat it outside, on the ground. | M |
| pie | 派 | A food with a soft sweet or hot inside, with flat soft food around it. | S |
| piece | 一塊、一片 | A part of something. | O |
| pineapple | 鳳梨 | A big yellow fruit with a hard skin, and a sweet inside. | S |
| pink | 粉紅色 | Light red. | S+O |
| pirate | 海盜 | A bad man on the sea who takes things from other people who go on the sea. | M |
| pizza | 披薩 | A flat round food, with many things on top, that you cook hot. | O |
| plan | 計畫 | What you think you will do, before you do it. | O |
| player | 球員、玩家 | A person who plays something. | M+O |
| playground | 遊樂場 | A place outside where children play, with big things to play on. | S |
| polar | 極地的 | At the top or at the bottom of the world, where it is very cold. | S |
| police | 警察 | People whose work is to keep people safe and to find people who do bad things. | O |
| pool | 游泳池 | A place with water that people go in to have a nice time and move in the water. | M+O |
| pop | 流行的 | Liked by many people, and made for them to hear. | M |
| popular | 受歡迎的 | That many people like. | O |
| positive | 正面的 | Good; saying yes; thinking about what is good. | O |
| post | 寄 | To send something to a person with the help of people who carry things to houses. | O |
| poster | 海報 | A big paper that you put up for people to look at. | S |
| pound | 英鎊；磅 | A kind of money in some lands. Or a way to say how heavy something is. | O |
| practice | 練習 | Doing something many times to do it better. | M+O |
| practise | 練習 | To do something many times to do it better. | M+O |
| prefer | 比較喜歡 | To like one more than another. | O |
| prepare | 準備 | To make something ready before it is needed. | O |
| pretty | 漂亮的；相當 | Nice to look at. | M+O |
| probably | 很可能 | That it can be true; more yes than no. | O |
| problem | 問題 | Something bad or hard that you have to think about so that it is good again. | O |
| product | 產品 | A thing that people make to sell. | O |
| program | 節目；程式 | Something that people look at or listen to, that is made for many people. | O |
| project | 專題、計畫 | Work on one big thing that people do together for some time. | O |
| puppy | 小狗 | A very young animal that people keep at home. | M |
| purple | 紫色 | Dark, like red and blue together. | S+O |
| quarter | 四分之一 | One of four same parts of a thing. | O |
| rabbit | 兔子 | A small animal with long ears that jumps. | M |
| racket | 球拍 | A thing for hitting in some plays. It has a long part to hold, and a round flat part with lines. | S |
| radio | 收音機 | A machine that you listen to, that brings you things to hear from far. | S+O |
| rainbow | 彩虹 | A big round line of red, yellow, green and blue in the sky, when the sun comes after rain. | M |
| reader | 讀者 | A person who reads. | O |
| real | 真的 | That is true; not made by people to look like another thing. | O |
| relax | 放鬆 | To stop work and feel good, with no work in your head. | O |
| repeat | 重複 | To say or do it again. | O |
| report | 報告 | What you say or write to tell people what happened or what you found. | O |
| restaurant | 餐廳 | A place where people give money to eat food that others make. | O |
| result | 結果 | What happens at the end because of something. | O |
| return | 返回；歸還 | To go back, or to give back. | O |
| rich | 富有的 | Having much money. | O |
| ride | 騎、乘坐 | To sit on something and go on it. | S+M+O |
| robot | 機器人 | A machine that does work like a person. | S |
| rock | 岩石 | A hard thing from the ground, big or small. | M |
| roller | 滾輪 | A round long thing that goes around. | M |
| routine | 日常作息 | What you do in the same way each day. | O |
| rug | 小地毯 | A soft thing on the ground of a room. | S |
| ruler | 尺 | A long flat thing with numbers that you use to make straight lines and to see how long something is. | S |
| salad | 沙拉 | A food of cold plants, cut and put together. | M+O |
| sandwich | 三明治 | Two soft flat parts of food, with other food between them. | M+O |
| saturday | 星期六 | The day of the week that has the number six. | M+O |
| sauce | 醬 | A thick food that you put on other food. | M |
| sausage | 香腸 | Meat that is cut very small, put in a long thin skin, and cooked. | S |
| scarf | 圍巾 | Something long and soft that you wear around your neck to be warm. | M |
| scary | 嚇人的 | Making you afraid. | S |
| scientist | 科學家 | A person whose work is to learn about the world by looking and by doing things to find out. | O |
| score | 得分 | The points that a person or a group gets in a play. | M |
| section | 部分、區 | A part of something bigger. | O |
| sentence | 句子 | A group of things that you say or write together, to tell one thing. | S+O |
| september | 九月 | The month of the year that has the number nine. | O |
| seventeen | 十七 | The number ten and seven. | S+O |
| seventeenth | 第十七 | The one that has ten and six things before it. | M |
| seventh | 第七 | The one that has six things before it. | M |
| seventy | 七十 | The number that is seven tens. | M+O |
| shall | 將要、要不要 | It is like will, when you say what you will do, or when you ask what to do. | M |
| shape | 形狀 | What the outside of a thing is like, round or flat. | M |
| share | 分享 | To give a part to other people, or to use together. | O |
| shark | 鯊魚 | A big animal in the sea that eats other animals and can hurt people. | M |
| shell | 殼 | The hard outside of some animals and plants. | S |
| shop | 商店；購物 | A place where people sell things. Or to go and buy things. | S+M+O |
| shorts | 短褲 | Short clothes for the legs. | S |
| should | 應該 | It is good if you do it. | O |
| shoulder | 肩膀 | The part of the body between the neck and the arm. | M |
| shout | 大叫 | To say something so that people far from you can hear. | M |
| shower | 淋浴 | To wash your body under water that comes down from above. Or a place for that. | M+O |
| sick | 生病的 | Not well. | M+O |
| silly | 傻傻的 | Doing things that are not good to do, like a small child. | S |
| similar | 相似的 | Nearly the same. | O |
| sing | 唱歌 | To make nice things for people to hear with your mouth. | S+O |
| singer | 歌手 | A person whose work is to make nice things for people to hear with the mouth. | O |
| sister | 姊妹 | A girl or a woman who has the same mother and father as you. | S+O |
| situation | 情況 | What is happening around you at a time. | O |
| sixteen | 十六 | The number ten and six. | S+O |
| sixteenth | 第十六 | The one that has ten and five things before it. | M |
| sixth | 第六 | The one that has five things before it. | M |
| sixty | 六十 | The number that is six tens. | M+O |
| skate | 溜冰 | To go fast on something hard and cold, with thin metal things under your feet. Or the thing that you wear on your foot for this. | M |
| skateboard | 滑板 | A flat thing made of wood with four small round parts under it. You stand on it and go fast. | S |
| skill | 技能 | How well a person can do something that the person learned. | O |
| skip | 跳繩式小跳；跳過 | To jump with small jumps, one foot and then the other foot. | M |
| snail | 蝸牛 | A small soft animal with a round hard house on its back. It moves very slowly. | M |
| soccer | 足球 | A play with two groups. People use their feet to move a big round thing to the other side. | S |
| sofa | 沙發 | A big soft thing where two or three people can sit. | S |
| somebody | 某人 | A person, and you do not know which person. | O |
| someone | 某人 | A person, and you do not know which person. | M+O |
| sometimes | 有時候 | At some times, but not always. | M+O |
| son | 兒子 | A boy or a man who is the child of a mother and a father. | M+O |
| soon | 很快 | In a short time from now. | O |
| spell | 拼字 | To say or write, one after the other, the small things that make something you say. | S+O |
| spend | 花（錢、時間） | To give money for things. Or to use time doing something. | O |
| spider | 蜘蛛 | A small animal with eight legs, that makes a thin line from its body to take small animals. | S |
| sport | 運動 | A play that uses your body, with things that you have to do and things that you cannot do. | S+O |
| sports | 運動（複數） | Plays that use your body, with things that you have to do and things that you cannot do. | M |
| stair | 樓梯 | One of the flat parts that you go up or down in a house. | M |
| student | 學生 | A person who learns at a place for learning. | O |
| study | 讀書、研究 | To learn about something by reading and thinking. | O |
| style | 風格 | The way that something is made or done. | O |
| subject | 科目；主題 | What you talk, write or learn about. | O |
| success | 成功 | When you get what you wanted. | O |
| sunday | 星期日 | The day of the week that has the number seven. | M+O |
| sunny | 晴朗的 | With much sun. | M+O |
| supermarket | 超市 | A very big place where people buy food and many other things. | M+O |
| sure | 確定的 | Knowing that it is true. | O |
| surprised | 驚訝的 | Feeling something when something new happens that you did not think about. | M |
| sweater | 毛衣 | Soft clothes for the top of the body, that keep you warm. | M+O |
| swimsuit | 泳衣 | Clothes that you wear when you go in the water. | M |
| tablet | 平板電腦 | A thin flat machine that you hold in your hand and touch with your fingers. | S |
| taxi | 計程車 | A machine for the road that carries a person, and the person gives money. | O |
| tea | 茶 | A hot drink made with a plant in hot water. | M+O |
| teach | 教 | To help a person learn something. | M+O |
| teacher | 老師 | A person whose work is to help people learn. | S+O |
| team | 隊伍 | A group of people who play or work together. | O |
| teddy | 泰迪熊 | A soft thing like a big animal with thick hair, that a child holds. | S |
| teenager | 青少年 | A young person who is ten and three to ten and nine years old. | O |
| telephone | 電話 | A small thing that you hold, to talk with a person who is far. | O |
| television | 電視 | A machine with a flat front where you look at things that move and listen to what people say. | S+O |
| temperature | 溫度 | How hot or cold something is. | M |
| tennis | 網球 | A play for two or four people. Each person uses a thing with a long part to hold and a round flat part, to hit a small round thing across to the other side. | S+O |
| tenth | 第十 | The one that has nine things before it. | M |
| terrible | 糟糕的 | Very, very bad. | M+O |
| text | 文字 | What is written on paper or on a machine. | M+O |
| thank | 感謝 | To say to a person that you are happy because that person did something good for you. | S+O |
| theater | 劇院 | A big place where many people sit to look at people who play other people. | O |
| third | 第三 | The one that has two things before it. | M+O |
| thirsty | 口渴的 | Wanting to drink. | M+O |
| thirteen | 十三 | The number ten and three. | S+O |
| thirteenth | 第十三 | The one that has ten and two things before it. | M |
| thirty | 三十 | The number that is three tens. | M+O |
| thursday | 星期四 | The day of the week that has the number four. | M+O |
| tick | 打勾 | A small line that you make to show that something is right. | S |
| tiger | 老虎 | A very big strong animal with yellow and black lines on its body. | S |
| today | 今天 | This day. | S+O |
| toilet | 廁所、馬桶 | A small room, or a thing in it, for when your body has to send out food and drink. | O |
| tomato | 番茄 | A soft round red food that grows on a plant. | S+O |
| tonight | 今晚 | The night of this day. | O |
| toothache | 牙痛 | A pain in a small hard white thing in your mouth. | M |
| toothbrush | 牙刷 | A small thing that you use to clean the small hard white things in your mouth. | M |
| toothpaste | 牙膏 | A soft thing that you put on a small thing to clean the small hard white things in your mouth. | M |
| topic | 主題 | What you talk or write about. | O |
| tourist | 觀光客 | A person who goes to a place far from home to look at it for some days, because the person likes it. | O |
| towel | 毛巾 | A soft thing that you use to make your body dry after you wash. | M |
| toy | 玩具 | A thing that a child plays with. | S |
| tractor | 拖拉機 | A big strong machine that people use to work on land where plants grow for food. | M |
| traffic | 交通 | Many machines on the road, going or waiting. | O |
| travel | 旅行 | To go from one place to another place, many times far. | M+O |
| treasure | 寶藏 | Many things of money and other good things, put in a place that no one knows. | M |
| trip | 旅程 | When you go to a place and come back. | M+O |
| truck | 卡車 | A very big machine for the road that carries heavy things. | S |
| tuesday | 星期二 | The day of the week that has the number two. | M+O |
| twelfth | 第十二 | The one that has ten and one things before it. | M |
| twelve | 十二 | The number ten and two. | S+O |
| twentieth | 第二十 | The one that has ten and nine things before it. | M |
| twenty | 二十 | The number ten and ten. | S+O |
| twice | 兩次 | Two times. | O |
| ugly | 醜的 | Not nice to look at. | S |
| uncle | 叔叔、舅舅 | A man who is the child of the same mother and father as your mother or father. | M+O |
| undressed | 沒穿衣服的 | Not wearing clothes. | M |
| university | 大學 | A very big place where people learn when they are not children, for many years. | O |
| until | 直到 | Up to a time, and then it stops. | O |
| upstairs | 樓上 | On the part of a house that is high, or to that part. | M+O |
| useful | 有用的 | That you can use well. | O |
| usually | 通常 | At most times; many times. | O |
| vacation | 假期 | A time when you do not work; you go to a nice place or stay at home, and you do what you like. | O |
| vegetable | 蔬菜 | A plant food that you eat, but is not a fruit. | M+O |
| video | 影片 | Moving things that you look at on a machine. | M+O |
| village | 村莊 | A very small place where people live, with few houses, far from big places. | M+O |
| visit | 拜訪、參觀 | To go to see a person or a place for a short time. | O |
| visitor | 訪客 | A person who comes to see a person or a place for a short time. | O |
| waiter | 服務生 | A man whose work is to give food to people at a place where they eat. | O |
| waterfall | 瀑布 | A place where water goes down from high to low, from a very high hard thing. | M |
| watermelon | 西瓜 | A very big round fruit with a green skin and a red inside full of water. | S |
| website | 網站 | A place on a machine where you can read and see many things, that people from all the world can find. | M+O |
| wednesday | 星期三 | The day of the week that has the number three. | M+O |
| weekend | 週末 | The last two days of the week. | M+O |
| welcome | 歡迎 | What you say when a person comes and you are happy. | O |
| whale | 鯨魚 | A very, very big animal that lives in the sea. | M |
| wife | 妻子 | A woman who lives with a man, and they love each other and want to be together always. | O |
| win | 贏 | To get the most points, or to be the first. | O |
| windy | 有風的 | With much wind. | M |
| wonderful | 很棒的 | Very, very good. | O |
| worker | 工人 | A person who works. | O |
| worry | 擔心 | To think about bad things that can happen, and feel bad. | S |
| would | 會（will 的過去式） | It is like will, but for a time before now, or for something that maybe will not happen. | S+M+O |
| wow | 哇 | What you say when something is very good and you did not think that it will happen. | S |
| writer | 作家 | A person whose work is to write things for people to read. | O |
| yeah | 對啊 | Yes. | O |
| yourself | 你自己 | You, and not another person. | O |
| zebra | 斑馬 | An animal with black and white lines on its body. | S |
| zoo | 動物園 | A place where people go to see animals from many lands. | S |

## 6. 第2層 Layer-2 additions

沒有。這一輪不用第2層。下一階段是 A2。

## 7. 略過的字 Skipped

| 類別 | 原因 | 項目 |
|---|---|---|
| 人名、稱謂、專有名詞 | 不是一般詞彙 | Alice n, Ann/Anna n, Alex n, Ben n, Bill n, Dan n, English adj + n, Eva n, Grace n, Hugo n, Jill n, Kim n, Lucy n, Mr title, Mrs title, Mark n, Matt n, Miss title, Nick n, Pat n, Sam n, Sue n, Tom n, Charlie n, Clare n, Daisy n, Fred n, Jack n, Jim n, Jane n, Julia n, Lily n, Mary n, Paul n, Peter n, Sally n, Vicky n, Zoe n |
| 縮寫 | 不是一般字 | OK adj + dis, CD n, DVD n, OK exclam., adj./adv., TV n. |
| 單一字母 | T-shirt、e-book 裡的 T、e 單獨不算字；shirt、book 保留 | T, e |
| 數字 digits | 阿拉伯數字不算字（數字**字**有保留） | 1–100, 1st–20th |
| 詞性標記和括號說明 | 不是字 | n, v, adj, adv, prep, det… |
| 與已涵蓋字重複的變化形 | 併到原形 | blonde→blond, dancing→dance, spelling→spell, skateboarding→skateboard, skating→skate, shopping→shop, beginning→begin, drawing→draw, called→call, skates→skate, meatballs→meatball, noodles→noodle, kilometre→kilometer, fishing→fish, painting→paint, cooking→cook, swimming→swim, dressed→dress, grown→grow, got→get, done→do |
| 當作變化形已涵蓋 | 原形已在第0或第1層 | badly, best, better, boots, cannot, hers, loudly, ours, quickly, quietly, slowly, theirs, worse, worst, yours |

## 8. 其他注意事項 Notes

- 新的第0層字會同時出現在原有定義中的可用字表，所以原有 584 個第1層定義不受影響，仍然通過。
- 每個字加上 `a1` 標籤和來源標籤（`a1-starters`, `a1-movers`, `a1-oxford`）。原有的 530 個已涵蓋字也加了 `a1` 標籤，方便之後篩選 A1 和進入 A2。
- 「待決定」分頁在提案裡是空的（0 個字）。
- 有些定義為了只用第0層字會比較長或比較不自然（例如 dictionary, dentist, toilet, kilometer）。建議之後挑出來再人工潤飾。
- 檔案：`layers-a1-proposal.json`（檢查：ALL PASS）。原本的 `site/core-words/layers.json` 沒有改。
