# Buoy Run • Breakwater Pilot

Steer a little pilot launch into the gold rings. Tap a number above a ring to let the boat navigate around the two islands. Use the arrow keys or WASD to take the helm. Three courses start in daylight and finish under the lighthouse beam.

[![Buoy Run, a pilot launch racing toward the first gate](buoy-run.jpg)](https://kanokeine.github.io/breakwater-pilot/)

## Play

[Download the offline course pack](offline/Buoy-Run-1.0.zip) · [Release and checksums](https://github.com/KanoKeine/breakwater-pilot/releases/tag/buoy-run-v1.0.0)

Open `index.html` after extracting the entire folder, or open the separate `Buoy-Run-1.0.html` file on its own in a modern browser with Canvas 2D, WebP and Pointer Events. No build step, login or network is needed to play. The single file is convenient for sharing offline. For a hosted example, serve the unzipped directory as static files.

- Tap or drag on water to steer. Ring numbers work as destinations. Cross each lit ring in order.
- Your first move starts the timer. Space pauses or resumes. R restarts. Selecting a different course starts a fresh run.
- V opens the sprite viewer. Pick a heading below the boat, use Left and Right to turn, Up to move one frame or Space to hold. Switch back and press Resume to continue a timed run.
- The help panel lists the times for each medal. Best times live in the current tab and clear on reload. Wide and portrait courses have separate times. If you rotate during a run, the chart keeps its shape until reset.

## Reuse the example

`helm.js` holds the projected movement, row selection and course logic. The controller advances at 120 ticks per second. View angles use water coordinates. When the cursor moves 20 px vertically it represents 40 water units. Wait until the angle moves beyond 55.5% of a sector before selecting the next row. The sprite's idle animation does not restart on a turn.

`chart.js` paints the scenery, light, gates, wake and viewer on Canvas 2D. `buoy.js` connects input, animation and accessibility controls. `sprat.webp` is a WebP preview of the free 2048 × 2048 Sprat sheet. Each of the eight rows has eight 256 × 256 frames. The anchor is (128, 156) from the top left. The frame advances every 125 ms. Rows face E, SE, S, SW, W, NW, N and NE.

[Get the original lossless sheet and Godot demo](https://github.com/KanoKeine/breakwater-pilot/releases/tag/v1.0.0). The Godot project is a separate one-course example. This web port has its own paths and two extra courses. It uses a simple circular approximation around each shoal. It has no navigation or training application outside the game.

## Verification

Run `node course-test.cjs` with Node 22 or later in the extracted folder. No dependencies or installation. Checks headings, fixed-step keyboard movement, paused time, island boundaries, direct links between gates, taps on numbers and 12,000 seeded point pairs.

## 简体中文

完整解压后打开 `index.html`，或直接打开独立版 `Buoy-Run-1.0.html`。点上方的“中文”切换语言。按顺序点亮金色浮标，点数字也能导航。方向键或 WASD 直接操船，空格暂停或恢复，R 重开。V 切到查看器，用左右键转向、上键逐帧、空格定格。查帧时计时暂停，切回后点继续。

三条航线各有金、银、铜牌目标。横竖版分别计分，成绩仅在本次打开期间生效。转屏时当前航线保持原样，重开后按新画幅显示。网页示例使用压缩的引航艇图集。[免费 Godot 工程](https://github.com/KanoKeine/breakwater-pilot/releases/tag/v1.0.0)含无损 PNG 和一条独立航线。

The MIT licence in LICENSE.txt covers this example and the Sprat 2D sheet. Retain the notice in copies and substantial portions. Other vessel artwork and 3D assets are outside this release. Made by Kanokeine Tools with generative AI assistance, procedural modeling and original drawings. No runtime AI, in-game ads or app analytics.

本示例和 Sprat 二维图集按 MIT 许可发布。请保留许可声明。未附其他船型或三维源文件。制作使用了生成式 AI 辅助、程序化建模和原创绘图。程序不含广告或访问统计。
