# New York Radio · 紐約漫遊

The checked-in `index.html` is a complete offline game. It runs on its own or inside the [Harbor Point game](../README.md). Open it with a WebGL 2 browser. Scenes, icons, recordings and music are generated locally. Three.js is distributed under the [MIT license](THREE-LICENSE.txt), also embedded in the bundle.

## Roosevelt Island

Start at Tramway Plaza. Walk left to the cherry trees, the campus, the hospital ruins and Four Freedoms Park. Walk right to Main Street, the community garden and the lighthouse. Tap a sign or use **街區** to walk to any of the fourteen outdoor stops. Select **搭紅巴士** for a free ride. In a building, tap the furniture or resident, or use **街區** to choose an interaction. **回到主街** returns to that doorway.

**居民委託** leads to three four-step stories. Each has a puzzle, free retries and a one-time $18 reward. Progress is saved at each step. Web players can take berries from the grocer and a tomato from the diner back to the rooftop. Other districts offer seven short reporting assignments at $10 each under **護照 → 街坊任務**. Old activity stamps count. The city reloads outdoors.

## 走進七個街區

到站後，沿街走到門前或點左上角「住家・商店・餐廳」。點地名步行，點人名找街坊，點「直達」可以直接進屋。每份餐點 $6，用餐後會拿到一份可以帶回屋頂的食材。

| 街區 | 住家 | 商店 | 餐廳 | 街頭體驗 |
| --- | --- | --- | --- | --- |
| 曼哈頓東城 | 光影公寓 | 街角花房 | 通宵餐車館 | 晨報頭版 |
| 中央公園周邊 | 觀鳥人之家 | 公園單車行 | 柳蔭茶亭 | 林鳥筆記 |
| 時報廣場 | 戲服師公寓 | 紅幕魔術店 | 午夜爵士廳 | 首演倒數 |
| 威廉斯堡 | 唱片閣樓 | 油墨工坊 | 磚窯披薩店 | 壓一張唱片 |
| 法拉盛 | 三代同堂 | 福光燈籠舖 | 金禾茶樓 | 揮春 |
| 布朗克斯 | 節拍公寓 | 九局球具行 | 香島廚房 | 四拍舞步 |
| 聖喬治 | 船匠小屋 | 潮汐釣具店 | 碼頭湯屋 | 小艇下水 |

每個入口都有一位街坊。到屋內找人聊天，也可以點選家具、工作檯和櫃檯。七項街頭活動首次完成各得 $12 和一件紀念品，之後可以免費練習。每家商店有一件 $5 的限定商品。到住家看當區收藏，或點「護照 → 街區收藏」查看全部 14 件紀念品。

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

Edit `src/` and check in the rebuilt `index.html`. Only the bundle is needed at runtime. `build.mjs` embeds scripts and styles in `src/shell.html`. For the movement test, run `node build.mjs --dev` followed by `node qa/playCity.mjs`, `node qa/walkIsland.mjs` and `node qa/blocks.mjs`. Debug controls and QA screenshots stay under the ignored `qa/output/` directory.

- `blocks.json` is the bilingual catalog shared with Godot. `districtArt.js` and `districtRooms.js` build the streets and cutaway interiors. `neighborhoods.js` and `localLife.js` handle purchases, friends, keepsakes and the seven challenges.
- `atlas.js`, `town.js` and `streetAudio.js` define destinations, interactions and field recordings. `rides.js` renders transit.
- `story.js` validates saves and handles rooftop crops, neighbors, music and seasonal progress. `mixtape.js` renders personal stereo WAV files.
- `main.js` handles the game loop, input, UI and persistence. `qa/bridge.mjs` serves the production files on a temporary loopback port and exercises both games through Chromium in an isolated profile, including offline mode and direct file access.

## Saves

Standalone play uses `concreteSeasons.rooftopRadio.v1` and its `.bak` copy. When opened in the game with `#harbor`, the frame receives data through a private MessagePort. The parent supplies either a solo trip or a farm's optional `newYork` field. It owns the rolling backup and writes recordings, postcards, earnings and receipts together. On the first visit you can explicitly copy a solo trip into an unlinked farm. After that, each farm has independent progress.

The farm journal records one `radio-<district>` receipt for each first recording and one `radio-show-<season>` per first broadcast. City-only reset and import leave these receipts intact. Exporting the whole farm preserves them. If a save fails, the city menu offers export and retry before leaving.
