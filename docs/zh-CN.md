# Breakwater Pilot 单船示例

[在线试玩三条航线](https://kanokeine.github.io/breakwater-pilot/) · [下载独立 HTML 和源码](https://github.com/KanoKeine/breakwater-pilot/releases/tag/buoy-run-v1.0.0)

点金色圆环或编号操船，按 V 查看八方向动画。网页示例使用同一艘免费的 Sprat 引航艇。下方 Godot 工程有一条独立航线。

这是一个可以直接运行和修改的 Godot 4 项目，含一艘引航艇及 64 帧透明素材。解压后导入根目录的 `project.godot`，等待图集导入，再按 F5 运行。项目不联网，无需安装插件。

- 点水面设定目标，或用方向键和 WASD 操舵。依次到达 5 个亮起的浮标。第一次移动才开始计时。
- 空格暂停或继续，R 重开。成绩只在本次运行中保留。
- V 打开检查界面，左右键切方向，上键前进一帧，空格暂停循环。再次按 V 返回。
- 图集 2048 × 2048，每帧 256 × 256，8 帧每秒。从上到下依次是东、东南、南、西南、西、西北、北、东北。每帧从左上角起的水线支点为 (128, 156)。

## 放进自己的项目

把 `harbor/vessels/sprat` 整个目录和 `harbor/helm.gd` 一起复制过去，在 Node2D 下实例化 `sprite.tscn` 并命名为 Boat。调用方法见[英文示例](../README.md)。由鼠标位置计算方向时，先把屏幕上的纵向距离乘以 2，消除相机俯角造成的压缩。

岸边建筑用于展示，未配置陆地碰撞。已在 macOS 的 Godot 4.5.1 和 4.8 验证。未测实体手机。本单船项目及 Sprat 二维图集采用 [MIT 许可](../LICENSE)，可用于商业项目，复用时请保留声明。未附其他船型或 3D 建模源文件。制作使用了生成式 AI 辅助。

## 从 Blender 取帧

用免费的[精灵动画取帧表](https://kanokeine.github.io/breakwater-pilot/loop-planner.html?lang=zh)试不同帧率，检查是否需要子帧，按结果设置 Godot 播放速度。支持下载 CSV，在浏览器本地计算。

## 六船素材包（可选）

[Breakwater Fleet](https://kanokeine-tools-shop.fourthwall.com/products/breakwater-fleet-6-animated-boats-for-godot-4-blender-glb?utm_source=github&utm_medium=readme&utm_campaign=breakwater_pilot_zh) 是我们单独销售的付费素材包，含六艘船的八方向图集、384 张独立透明帧、Blender 源文件和 GLB 模型。各船可单独导入 Godot，也可在本地合并后按 Tab 换船。完整包采用单独的美术许可。这里的 Sprat 二维图集和示例代码仍可按 MIT 许可免费使用，无需购买。
