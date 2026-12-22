# New York Radio · 紐約漫遊

The checked-in `index.html` is a complete offline game. It runs on its own or inside the [Harbor Point game](../README.md). Open it with a WebGL 2 browser. Scenes, icons, recordings and music are generated locally. Three.js is distributed under the [MIT license](THREE-LICENSE.txt), also embedded in the bundle.

## 街坊的一天

八區各有三間住宅、三間商店、三間餐廳和七位居民。加上羅斯福島的圖書館，全市共 73 間可進入的室內空間。居民與室友同住，會在不同時間出門，走去工作、吃午餐、逛街和散步。

點「街坊作息」查看本區居民的住處、工作地點和當天行程，選一個人就能前往他目前的位置。例如羅斯福島的露絲在 08:24 出門，09:02 到纜車書店上班，11:47 在渡口小館吃午餐，16:15 到島上鮮果店購物，18:38 回到東河電台公寓。

和居民說話時會看到本人的半身像。好感度達到一顆心後，他們會笑著揮手。屋頂可用無線電與阿珍、米娜和里奧通話。

街區的每日作息從 08:00 到 21:00，散步時每兩秒過一分鐘。開啟選單或帶路找人時時間暫停。點時鐘就可以切換時段，日期不變。晚上九點後仍可繼續探索。每天重複同一份個人行程，離線時時間暫停。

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

- `portraits.js` renders chest-up poses from the same rigs as the walking actors. The Godot exporter uses the same studio for each expression.
- `avenues.json` contains 48 additional places and 56 daily schedules shared with Godot. `avenueArt.js` and `avenueRooms.js` build the new scenes. `routines.js`, `crowd.js` and `households.js` handle time, walking and the resident directory.
- `blocks.json` is the original bilingual catalog shared with Godot. `districtArt.js` and `districtRooms.js` build the streets and cutaway interiors. `neighborhoods.js` and `localLife.js` handle purchases, friends, keepsakes and the seven challenges.
- `atlas.js`, `town.js` and `streetAudio.js` define destinations, interactions and field recordings. `rides.js` renders transit.
- `story.js` validates saves and handles rooftop crops, neighbors, music and seasonal progress. `mixtape.js` renders personal stereo WAV files.
- `main.js` handles the game loop, input, UI and persistence. `qa/bridge.mjs` serves the production files on a temporary loopback port and exercises both games through Chromium in an isolated profile, including offline mode and direct file access.

## Saves

Standalone play uses `concreteSeasons.rooftopRadio.v1` and its `.bak` copy. When opened in the game with `#harbor`, the frame receives data through a private MessagePort. The parent supplies either a solo trip or a farm's optional `newYork` field. It owns the rolling backup and writes recordings, postcards, earnings and receipts together. On the first visit you can explicitly copy a solo trip into an unlinked farm. After that, each farm has independent progress.

The farm journal records one `radio-<district>` receipt for each first recording and one `radio-show-<season>` per first broadcast. City-only reset and import leave these receipts intact. Exporting the whole farm preserves them. If a save fails, the city menu offers export and retry before leaving.
