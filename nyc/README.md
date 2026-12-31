# New York Radio · 紐約漫遊

The checked-in `index.html` is a complete offline game. It runs on its own or inside the [Harbor Point game](../README.md). Open it with a WebGL 2 browser. The [direct New York link](https://kayi8577.github.io/concrete-seasons/nyc/) opens the 3D game on Roosevelt Island. The parent website also contains a separate pixel-art Harbor Point farm; choosing its save slot opens that older 2D game. On iPhone, add the direct New York page to the Home Screen, open its icon once while connected, and wait for the green offline-ready message before riding the subway. Scenes, icons, recordings and music are generated locally. Three.js is distributed under the [MIT license](THREE-LICENSE.txt), also embedded in the bundle.

### 音樂

開啟「聲音」後，八個街區各有自己的循環主題。居民故事依友情、親密、沉思、希望和道別五種情緒選曲；十二場活動各有獨立配樂，進入活動玩法後繼續播放，結束對話或離開場地會切回所在地的音樂。切換時淡入淡出。所有曲子由 `src/music_cues.json` 的原創音符資料在本機合成，離線可以播放。iPhone 第一次點畫面後才會啟動聲音；選單可隨時關閉。

## 街坊的一天

八區各有三間住宅、三間商店、三間餐廳和七位居民。加上羅斯福島的圖書館，全市共 73 間可進入的室內空間。居民與室友同住，會在不同時間出門，走去工作、吃午餐、逛街和散步。

點「街坊作息」查看本區居民的住處、工作地點和當天行程，選一個人就能前往他目前的位置。例如羅斯福島的露絲在 08:24 出門，09:02 到纜車書店上班，11:47 在渡口小館吃午餐，16:15 到島上鮮果店購物，18:38 回到東河電台公寓。

八區原有的 56 位居民都有 C 版水彩半身像，會依對白換上平常、開心、擔心、難過、驚訝或害羞的表情。

和八區任一位居民面對面交談時，選「個人故事」開始第一章。每個人的故事共有三章，按「完成本章」才會存下進度並開啟下一章。中途離開可以從該章開頭再讀，選有勾號的章節可以重溫。居民名單和個人頁都顯示已完成的章數。

原有的 56 位居民都可以「聊聊近況」。每人三個自由話題，初次見面就能任選。新增的 52 組會依居民居家、工作、外出的行程推薦一題。米娜、里奧、艾莉和阿哲保留原有的選項。閱讀或重溫不消耗時間，不改變章節、好感或任務。屋頂仍可用無線電與阿珍、米娜和里奧通話。

### 通勤與街坊群聊

打開地圖或街坊名單，選「通勤與街坊群聊」。消息來自遊戲日曆。第一年春 2 日早上，7 號線有列車故障。把時鐘調到 09:10，看看小琪和阿哲的訊息。從皇后區去時報廣場時，可以照原路等車，也可以轉搭長島鐵路。地圖會比較車程和預計到達時間。接近恢復行車的時間，原路可能更快。

全市有 24 種通勤狀況，涵蓋地鐵、纜車和兩種渡輪。只有受影響路段會增加遊戲內的分鐘數，改道不會取得原路線的搭乘紀錄。遇到延誤的街坊會晚點上班，看看他的作息就知道何時到。交通狀況日後可能再發生，個人故事只收錄一次。

另外 24 組群聊由八區全部 56 位居民參與，回覆分 08:00、12:00 和 18:00 出現。等到隔天，可在同一頁回看已發生的通勤對話和生活消息。遊戲內的路線、班次、延誤與改道都經過簡化，沒有連接即時交通服務。

### 街坊也會主動約你

從活動前四天到當天，留意街上的手機訊息和「紐約活動日曆」。也可以在街坊名單、對方的個人行程裡讀邀請。第一年棒球開幕戰有羅斯福島街坊的歡迎邀請。往後，平常聊天累積的好感、一起參加活動的經歷、對方喜歡的活動和當天的行程都會影響誰先開口。一次只顯示最近一場活動的一份邀請，已經有約的場次會略過。正在離城的居民不會從街上發來邀請。

獨立日煙火和跨年有機會收到單獨約會的邀請。每個人需要的熟悉程度不同。正在交往、已婚、故事裡已有固定伴侶，或當天已約好其他街坊的居民，會以朋友身分邀你。當天養病或離城的人會先處理自己的事。

- **答應**後，約定會寫入活動日曆。活動當天前往主辦街區，完成玩法後就能在紀念冊重溫同行回憶。
- **晚點回覆**會保留原來的邀請，關閉對話和重新讀檔也一樣。過了活動日期，邀請自然失效。
- **婉拒**時，對方會用自己的方式回答。婉拒不扣好感。以活動日計算，同一位街坊接下來 30 天不再主動邀你，日常交流照舊。當天仍能自己去玩。

### 和街坊一起玩

在「紐約活動日曆」選一場活動，按「約人同行」，或從街坊的個人行程發出邀請。八區共 56 位常住居民都能邀請。當天養病或離城的人暫時無法赴約，有伴或約了朋友的人會以朋友身分同行。每場每年可以先約一人，出發前能取消或改約。選擇等待會先列出可能錯過的約定。

不用先約人。活動當天 19:10 至 19:50，主辦區的街坊會按當時的交情、伴侶關係和休假狀況自行結伴，前往戶外集合。可從日曆前往見他們，也可以自己走去。邀請其他區的居民時，對方會直接在玩法中和你會合。

| 時節 | 可以做的事 |
| --- | --- |
| 春 | 棒球開幕戰抓準球進金色區域的時機揮棒。五區巡遊按住踩踏，放開滑行。 |
| 夏 | 跟著驕傲遊行的彩帶打拍子。在布魯克林選顏色和位置，親手放四朵煙火。開放街道期間繞過路障，找齊三站。 |
| 秋 | 在羅斯福島畫壁畫，選色、拖曳或復原。在中央公園替南瓜船掌舵。跑馬拉松穿越五區，控制感恩節遊行的大氣球抵抗陣風。 |
| 冬 | 記住三輪亮燈順序，點亮聖誕樹。和同行者在時報廣場一起倒數十秒，到零時送上祝福。照鼓譜讓法拉盛的舞獅跳起來。 |

賽道採縮短的 3D 路線。持續按住跑步或踩踏，也可按住空白鍵，用左右鍵換道，接水加速、閃避路錐。十二場都可以在主辦區參加。跨年倒數完成會進入隔天早上，可在下一年的活動日再玩；其他活動可在當天重玩。每場保留最高分，和同一場的街坊故事、紀念品分開記錄。中途離開不記分。同行完成後，紀念冊會記住最近 72 次同行，每天最多一筆。重玩不會洗掉當天的同行者。煙火和跨年各有 56 人專屬台詞。

### 紐約活動日曆

從地圖或街坊名單打開「紐約活動日曆」。可查看全年的活動，也能確認後等到下一場的早上。等待會推進所有街區，可能錯過探親和當日活動。農場與屋頂的日期不變。活動當天到主辦街區，從日曆或街頭提示參加。煙火從 20:30 開始，跨年從 21:00 入場等午夜倒數。跨年先完成當晚主持人的故事，以免倒數後錯過；完成倒數便會到隔天 08:00。

| 遊戲季節 | 活動日 |
| --- | --- |
| 春季 | 4 日布朗克斯棒球開幕戰、21 日五區單車巡遊 |
| 夏季 | 7 日紐約同志驕傲遊行、13 日美國獨立日東河煙火、24 日夏日開放街道 |
| 秋季 | 4 日羅斯福島秋季藝術節、19 日中央公園萬聖節南瓜船隊、23 日紐約馬拉松、29 日感恩節大遊行 |
| 冬季 | 3 日洛克斐勒中心聖誕樹點燈、11 日時報廣場跨年降球、25 日法拉盛農曆新年遊行 |

每場活動前三次參加會聽到不同的邀請，各有兩種做法。未參加的年份會保留進度。第四至六次能體驗上回沒選的做法。每場活動每天只能領一次紀念品，重看不會重複領取。收齊 72 件後，節慶佈景仍會年年出現。

### 日曆與存檔結構

`src/city_calendar.json` 定義全市共用的一年長度、季節長度、訪客探親天數、邀約期限，以及夜間活動的入場和結束時間。八戶訪客的生日、固定探親節日和對話在 `src/letters.json`；十二場可玩活動的日期、地點和故事在 `src/nyc_events.json`。日曆模組按街區絕對日期推算當天事件，存檔只保留日期、人物 ID、選擇和已完成紀錄，不存整年的事件清單。活動畫面讀取日曆規則，不自行決定哪一天跨年或哪一場要先看故事。

修改生日或節日內容後，執行 `npm test` 會檢查日期範圍、探親日期是否重疊、活動時間和舊存檔。Godot 版的內容檔由 `tools/sync_blocks.mjs` 從同一份 JSON 生成。
既有存檔把日期記為絕對天數；若日後改一年天數或搬動已發生的生日與節日，仍須為舊檔寫明確的版本遷移。

取材自[羅斯福島現場壁畫活動](https://www.rioc.ny.gov/news-and-events/advisories/70)、[中央公園南瓜船](https://www.centralparknyc.org/articles/the-hair-raising-history-of-the-halloween-pumpkin-flotilla)、[紐約市夏日開放街道](https://www.nyc.gov/html/dot/html/pedestrians/summerstreets.shtml)與[時報廣場跨年](https://www.timessquarenyc.org/nye/nye-faq)等活動。所有日期都配合遊戲的一年 120 天安排。場地由現有街區代表，人物、活動中的選擇和紀念品為原創內容。

在 `nyc` 下執行 `npm test`，再依序執行 `node build.mjs --dev`、`node qa/commute.mjs`、`node qa/festivals.mjs`、`node qa/festivalPlay.mjs` 和 `node qa/invitations.mjs`，可檢查街區切換、現場模型、畫面、十二場玩法、主動邀約與讀檔。

### 街坊近況與共同回憶

打開「街坊作息」，選「街坊近況」查看全市或個別街區的消息。即使沒去過那個街區，56 位居民也會隨遊戲日曆結識、談戀愛、分手或成家。有人分開數年後重拾友誼，有人再試一次。居民換工作或在區內搬家後，行程和實際碰面的地點會一起改變。拜訪新家時可以留意合照和紀念物。

八區各有三次居民會在特定日子親口提出委託，分布在初識、幾年後的生活轉折與後來的節慶重逢，內容與自己的生活和另一位居民有關。必須當面答應，再於 18:10 至 18:39 到約定的店裡遇到兩人。聽完對話後，動手找線索、排故事順序或在小地圖連路線，完成才會獲得 $5。玩法沒有倒數，點錯可以再試，每一步都存到本機；坐地鐵沒訊號、鎖屏後回來也能接著做。玩家沒去，居民仍照自己的日子生活。只有在場才會聽到碰面的對話，雙方的個人頁會留下「共同回憶」，消息也會標上「我也在場」。沒有固定碰面地點的生活事件，可以在當天找到當事人，聽他親口轉述。錯過時，日誌只記近況，不會顯示未曾聽見的對白。

可以過一晚，也可以確認後等到下次消息。所有街區都會經過相同的晚數，期間可能錯過親友來訪。街區內等待不會推進農場日期，回農場過日子會帶動街區日曆。關閉遊戲時時間暫停。

每份新存檔會固定各區分支和日期，舊檔依街區日期接續，已發生的故事可回看。252 段故事包含不同路線，每個存檔只會走到其中一部分。第八至第十年，同一個節日會接續上次的故事。寫好的篇章走完後，居民保留工作、家庭和住處，平常仍會結伴外出。

在 `nyc` 執行 `npm test`，再執行 `node build.mjs --dev`、`node qa/townlife.mjs` 和 `node qa/requests.mjs`，可用 WebKit 驗證八區的碰面、委託、工作、搬家、存讀檔和窄螢幕操作。

### 家書與重逢

從街坊名單選「家書與重逢」，或直接和表中的居民聊起遠方的消息。聽完按「記在手帳上」才開始計算抵達日。可以在指引裡選「街區過一晚」，單純調整時鐘不會推進日期。

| 街區 | 找誰 | 等誰回來 | 抵達前 | 重逢後等消息 |
| --- | --- | --- | --- | --- |
| 羅斯福島 | 馬克 | 女兒妮可 | 1 晚 | 2 晚 |
| 曼哈頓東城 | 阿健 | 爸爸健伯 | 3 晚 | 1 晚 |
| 中央公園 | 悠 | 丈夫晴人 | 2 晚 | 3 晚 |
| 時報廣場 | 薇拉 | 伴侶碧雅 | 4 晚 | 2 晚 |
| 布魯克林 | 露西亞 | 叔公吉諾 | 2 晚 | 1 晚 |
| 法拉盛 | 明叔 | 太太秀蘭 | 3 晚 | 2 晚 |
| 布朗克斯 | 瑪雅 | 外婆露茲 | 4 晚 | 3 晚 |
| 史泰登島 | 黛西 | 姊姊艾芮絲 | 1 晚 | 2 晚 |

抵達後，訪客會出現在街道、住宅和店舖，也會加入當區名冊。從「家書與重逢」查看訪客行程，選「早晨出門」、「一起午餐」或「逛街」會把時間調到該段行程。兩人在餐廳用餐或一起在家時，點其中一人選「一家人聊聊」，兩個場合的對話不同。

選「家書與重逢」的 20:30 捷徑回家見兩人。第一次重逢沒有期限。

### 誰來決定去留

初訪的兩句回應都是建議。讀完兩人的回話、記下建議後，訪客還會住一至三晚。去「家書與重逢」能看到對方正在掛心的事。可以慢慢陪他們過日子，也能確認後直接等到答覆。每戶都按自己答覆當天的街區日期作決定。換景、調時鐘或重讀對話都不會改變結果。

例如，春天妮可能在島上市集擺攤，冬天她得回曼哈頓守攤。其他季節裡，晴人、碧雅和艾芮絲想在不同的日子再聊一次，健伯和秀蘭希望你也認識家裡的人。妮可、吉諾和露茲兩種相處方式都接受。自由話題和一家人聊聊同一天合計一次，提出建議前最近一次見面也算。回頭看初訪時，手帳會分開記住你的話和對方的決定。

### 搬進來以後

初訪時留下的人、日後探親才搬回來的人，都會換上居民的工作行程，開啟三章個人故事。每人有三個自由話題、三張對話立繪和一個可行走的 3D 模型。

搬入後有兩次家中消息，各提早三晚通知，往後不會每年重演。急事要離家 7 至 14 晚，交情再深也得走一趟。較長的外地邀約通常要離開 32 至 46 晚，部分工作會再延長一年。對方會考慮在這裡結交的朋友和你們一起經歷的個人故事，再決定接下或婉拒。八人的邀約、考慮條件和日程各有不同。

在外地時，街區名冊和家中暫時找不到本人。從任何街區打開「遠方來信與電話」，可查看目的地、回家日和最新明信片。出發隔天會寄出明信片，每天可以各寫一封信、打一通電話和送一份禮物。這段時間無法另約過節。行程結束會自動回家，友誼、個人故事、原來的約定和信件都會保留。

直接等待會推進全市的日期，可能錯過其他家人的探親。舊存檔會沿用已經選定的去留。已經排好的行程會照原訂日期走完。舊檔若缺少搬入紀錄，會從更新後第一次進入街區的日期開始計算行程。

### 遠方來信與電話

第一次離開後，在任一區的街坊名單打開「遠方來信與電話」。隔一晚會有信，第三晚會有來電。之後兩者各隔十晚輪替，每人有三封信、兩通電話。信箱保留每個標題最新的一則，遇到本人正回家探親就順延到離開那天。沒接到可以回撥。讀完收信或掛電話才會記下已讀和回答，重聽時沿用當時的回應。

街區一年有四季，每季 30 天。每季 15 日依次是春日街坊節、夏夜市集、屋頂豐收節、冬日港燈節。每戶參加其中三個，另有一個家人的生日。

| 春 | 夏 | 秋 | 冬 |
| --- | --- | --- | --- |
| 馬克 7 日 | 悠 6 日 | 露西亞 6 日 | 瑪雅 6 日 |
| 阿健 23 日 | 薇拉 24 日 | 明叔 22 日 | 黛西 24 日 |

離家滿四晚後才會回來，每次住三天。從「家書與重逢」可以等到下一次探親，也能逐晚過夜。等待會一起推進所有街區的日期。探親期間到家裡找兩人，或用 20:30 捷徑，讀完回應再確認邀請或道別。若選擇道別，這次仍會住滿三天。錯過了也能等到下次再談。搬回來後保留原先的選擇和通信紀錄，開啟常住工作、好感與個人故事。日後有事外出時，會另寄旅途明信片。

在屋頂過夜、或回連動農場過夜再進紐約，也會計入街區日曆。街區內的等待不會改變屋頂和農場日期。舊版沒有記錄離家日，會從更新後首次進入的街區日期開始計算。

### 主動聯絡與節日邀約

從任一區的「遠方來信與電話」選一位已經離開的訪客。每人每天可各寫一封信、打一次電話、寄一份禮物。每種聯絡方式都會保留最近一次的內容和回應，搬回來後仍能翻閱。

- 選一個信件開頭，再寫最多 120 字。可以預覽、修改，確認後才寄出。對方的回信依主題而定。
- 選一個通話話題，聽完開場後回應。讀完回答並掛電話才記錄。重聽不會重複增加好感。
- 蜂蜜餅乾 $3、紐約街景明信片組 $4、手縫小布袋 $5，價格含郵資。確認後才會扣款，每人有自己的最愛。
- 每次可約一個節日，包括原本不會回來的那一季。約好後到當區的「家書與重逢」查看行程，可以等到下一次探親或直接等到約好的節日。直接等待會一併推進其他街區，可能錯過期間的探親。受邀回來會有專屬問候，這次邀請只適用於選定的日期。

初次短住及再次探親時，和訪客聊完近況或一家人聊聊，每天合計增加 1 點好感。寫信、去電、接完新來電或回撥、寄禮物、邀請過節各加 1 點，送最喜歡的禮物加 2 點。和當地家人的交情最多再加 2 點，總分最高 10 點。

### 那晚的約定

初訪後選擇離開的訪客，會在探親時重新考慮工作和家人的安排。

等訪客回家探親，晚上到家中和兩人聊聊，或從「家書與重逢」選 20:30 捷徑。生日或節慶對話後，可以聽聽對方的難處，一起想個辦法，也可以只約好下次再見。讀完回應，確認記下約定後，這戶人家會記得自己選了哪條路。搬回家還要另外確認。

| 訪客 | 放不下的事 | 可以一起做的事 |
| --- | --- | --- |
| 妮可 | 兩岸的熟客 | 用信封比對地址卡，或聊聊怎麼讓客人認出領件的地方 |
| 健伯 | 六位還不敢揭鍋蓋的學生 | 先回去帶班，讓學生隔著電話報火候，或趁下次受邀過節讓他們當家 |
| 晴人 | 圖鑑末頁的雛鳥 | 寄信後等到秋冬，或讓他先回海邊和觀鳥員交接，再打電話 |
| 碧雅 | 還在等她打暗號的徒弟 | 跟著巡演車去下一站，靠一次試音電話或一封信讓徒弟接手 |
| 吉諾 | 露西亞想自己經營的餅店 | 和叔公聊聊收桌的習慣，或跟露西亞交朋友，問她想交出哪一班 |
| 秀蘭 | 女兒復工後的接送安排 | 等她回多倫多，寄信陪外孫認路，或打電話一起安排輪班 |
| 露茲 | 波多黎各的芭樂園 | 等秋天收完果子，或交出鑰匙後應邀回來過節 |
| 艾芮絲 | 兩姊妹共用一張陶桌 | 和黛西交朋友，或邀姊姊回來過節、試做一艘小船 |

好感仍然有用。每戶對相處時間的需要不同，滿好感也無法跳過交接、照顧家人或季節的限制。要等對方回去才辦得到的事情，請在這次探親結束後再聯絡。先前打過的電話和寄過的信不會代替新的約定。需要下一次應邀過節的安排，已經預約的未來節日也算，等本人赴約才生效。

「家書與重逢」和信箱會顯示選過的安排、還沒完成的事，以及當晚的對話。若對方必須離開，可以在指引裡等到送行後，或繼續陪伴到這次探親結束。之後再見面時，可以問對方現在的想法。搬回後仍能重讀約定和交接的結果，友誼及個人故事照常累積。

### 街坊的故事

從「街坊作息」查看本區的故事。每區有三次相遇，晚上拜訪時的選擇會改變下次見面的對話。從「護照」可以重溫已經聽過的段落。

街區的每日作息從 08:00 到 21:00，散步時每兩秒過一分鐘。開啟選單或帶路找人時時間暫停。點時鐘就可以切換時段，日期不變。晚上九點後仍可繼續探索。遇到約會、養病或休假時，當天的行程會跟著調整。

下表列出新增的 48 間場所。店主外出時可使用自助結帳。在「護照 → 購物手帳」可查 16 家新商店的購物紀錄，每件商品 $5，可買一次。新餐廳每份餐點 $6，可以重複點餐。

| 街區 | 新住宅 | 新商店 | 新餐廳 |
| --- | --- | --- | --- |
| 羅斯福島 | 東河電台公寓、花園陽台屋 | 纜車書店、島北車行 | 晨渡麵包房、河灣海鮮屋 |
| 曼哈頓東城 | 鋼琴師公寓、頂樓測繪室 | 第三大道帽店、夜讀舊書店 | 東城咖啡室、第二大道麵屋 |
| 中央公園周邊 | 蕨園褐石屋、湖畔畫室 | 榆樹陶坊、草坪風箏舖 | 橡果烘焙坊、長草坪野餐屋 |
| 時報廣場 | 伴奏師之家、舞者閣樓 | 劇場唱片行、假面工房 | 幕間咖啡、散場漢堡店 |
| 威廉斯堡 | 版畫師之家、鼓手倉庫閣樓 | 磚牆陶工室、河岸單車房 | 酸種麵包工房、高架橋漢堡 |
| 法拉盛 | 蘭花公寓、書法家小樓 | 山霧茶莊、新華書屋 | 巷口珍奶、老街麵館 |
| 布朗克斯 | 康加鼓之家、壁畫家公寓 | 南區唱片行、球場帽舖 | 節奏咖啡、陽光玉米餅 |
| 聖喬治 | 海圖老宅、港口電台閣樓 | 小帆船模型店、貝殼陶舍 | 船長烘焙屋、白帆海鮮餐館 |

## Roosevelt Island

Start at Tramway Plaza. Walk left to the cherry trees, the campus, the hospital ruins and Four Freedoms Park. Walk right to Main Street, the community garden and the lighthouse. Tap a sign or use **街區** to walk to any of the twenty outdoor stops. Select **搭紅巴士** for a free ride. In a building, tap the furniture or resident, or use **街區** to choose an interaction. **回到主街** returns to that doorway.

**居民委託** leads to three four-step stories. Each has a puzzle, free retries and a one-time $18 reward. Progress is saved at each step. Web players can take berries from the grocer and a tomato from the diner back to the rooftop. Other districts offer seven short reporting assignments at $10 each under **護照 → 街坊任務**. Old activity stamps count. The city reloads outdoors.

## 七區的街頭體驗與原有店家

到站後，沿街走到門前或點左上角「住家・商店・餐廳」。點地名步行，點頭像找街坊，點「直達」可以直接進屋。每份餐點 $6，用餐後會拿到一份可以帶回屋頂的食材。

| 街區 | 住家 | 商店 | 餐廳 | 街頭體驗 |
| --- | --- | --- | --- | --- |
| 曼哈頓東城 | 光影公寓 | 街角花房 | 通宵餐車館 | 晨報頭版 |
| 中央公園周邊 | 觀鳥人之家 | 公園單車行 | 柳蔭茶亭 | 林鳥筆記 |
| 時報廣場 | 戲服師公寓 | 紅幕魔術店 | 午夜爵士廳 | 首演倒數 |
| 威廉斯堡 | 唱片閣樓 | 油墨工坊 | 磚窯披薩店 | 壓一張唱片 |
| 法拉盛 | 三代同堂 | 福光燈籠舖 | 金禾茶樓 | 揮春 |
| 布朗克斯 | 節拍公寓 | 九局球具行 | 香島廚房 | 四拍舞步 |
| 聖喬治 | 船匠小屋 | 潮汐釣具店 | 碼頭湯屋 | 小艇下水 |

到屋內找人聊天，也可以點選家具、工作檯和櫃檯。七項街頭活動首次完成各得 $12 和一件紀念品，之後可以免費練習。表內各家商店都有一件 $5 的限定商品。到住家看當區收藏，或點「護照 → 街區收藏」查看全部 14 件紀念品。

## Development

### Architecture boundaries

`src/*.json` owns authored people, districts, schedules, dialogue, events and calendar rules. The matching Godot catalogs are generated from these files. `story.js` owns farm progress; `cityClock.js` advances only city mornings and calls `visits.js` to advance social state. `routines.js`, `townlife.js` and the other rule modules derive residents' lives from saved IDs and dates. `town.js`, `walk.js` and the menu modules render those results. `cityStorage.js` owns save validation, backup rotation and the farm bridge write; `main.js` connects input and display. A city wait should call `cityMorning`, never edit the city day and time separately.

After changing a shared catalog, run `node tools/sync_blocks.mjs` in the Godot project. Its `node tools/check_new_york_architecture.mjs` guard checks the Web import graph, catalog manifest and Godot lower-layer imports. The current Web entry point still coordinates UI and save results; keep new simulation rules in rule modules.

Use Node 22 or newer. Run these commands from `nyc/`.

```sh
npm ci
npm test
npm run build
npx playwright install chromium webkit
node qa/island.mjs
node qa/bridge.mjs
node qa/newyork.mjs
node qa/newyork.mjs mobile
```

Edit `src/` and check in the rebuilt `index.html`. Only the bundle is needed at runtime. `build.mjs` embeds scripts and styles in `src/shell.html`. For the movement test, run `node build.mjs --dev` followed by `node qa/playCity.mjs`, `node qa/walkIsland.mjs` `node qa/blocks.mjs` `node qa/routines.mjs` and `node qa/portraits.mjs webkit`. Debug controls and QA screenshots stay under the ignored `qa/output/` directory.

- The 56 residents have 336 illustrated expressions. Each character has six individually posed, transparent WebP frames so the browser only has to decode the faces on screen. All frames are embedded in the offline bundle. To import a new source sheet, install cwebp and Playwright Chromium and run `node tools/pack-portraits.mjs path/to/sheets rivendor` with a 3 × 2 rivendor.png. Place calm, happy and worried across the top and sad, surprised and shy below.
- `src/voices.json` supplies 56 personal stories with 168 chapters in total. Each resident also has three independent `freeTopics` for a total of 168 conversations. Completing a chapter records its count in `ny.personal` using a permanent resident ID. Older saves can omit this field. After a development build run `node qa/personal.mjs`, `node qa/moments.mjs` and `node qa/encounters.mjs` to test personal progress, open topics and district stories.
- `src/visits.json` supplies eight bilingual homecomings. `ny.visits` stores remaining nights and an optional choice per host. Visiting family members use 24 illustrated portraits in `src/visitors`. Run `node qa/visits.mjs` after a development build to check both choices, interrupted replies, home visibility and reload.
- `src/lives.json` supplies the first decision, seasonal concerns and two later trips per family. `ny.lives` keeps the advice and actual decision separate. Travel windows derive from the move date and the first day local ties were established. Run `node qa/lives.mjs` after a development build to check trips, portraits, mail and 3D presence.
- `src/guests.json` defines the eight family members. Each has two routes, a host, free conversations, three chapters and two shared family scenes. `routines.js` derives the active roster from the current save. The stable ID `guest-<host>` is shared by the model, renderer, profile, friendship and chapter counters. `src/visitorModels.js` supplies their individual geometry and walk settings for both editions. Run `node qa/guests.mjs` after a development build to check 96 walks, family interactions, both outcomes, friendship and personal stories.
- `avenues.json` contains 48 additional places and 56 daily schedules shared with Godot. `avenueArt.js` and `avenueRooms.js` build the new scenes. `routines.js`, `crowd.js` and `households.js` handle time, walking and the resident directory.
- `blocks.json` is the original bilingual catalog shared with Godot. `districtArt.js` and `districtRooms.js` build the streets and cutaway interiors. `neighborhoods.js` and `localLife.js` handle purchases, friends, keepsakes and the seven challenges.
- `atlas.js`, `town.js` and `streetAudio.js` define destinations, interactions and field recordings. `rides.js` renders transit.
- `story.js` validates saves and handles rooftop crops, neighbors, music and seasonal progress. `mixtape.js` renders personal stereo WAV files.
- `main.js` handles the game loop, input, UI and save results; `cityStorage.js` handles load, validation, backup rotation and writes. `qa/bridge.mjs` serves the production files on a temporary loopback port and exercises both games through Chromium in an isolated profile, including offline mode and direct file access.

## Saves

Standalone play uses `concreteSeasons.rooftopRadio.v1` and its `.bak` copy. When opened in the game with `#harbor`, the frame receives data through a private MessagePort. The parent supplies either a solo trip or a farm's optional `newYork` field. It owns the rolling backup and writes recordings, postcards, earnings and receipts together. On the first visit you can explicitly copy a solo trip into an unlinked farm. After that, each farm has independent progress.

The farm journal records one `radio-<district>` receipt for each first recording and one `radio-show-<season>` per first broadcast. City-only reset and import leave these receipts intact. Exporting the whole farm preserves them. If a save fails, the city menu offers export and retry before leaving.
