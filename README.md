# Breakwater Pilot · Godot 4 boat demo

![Breakwater Pilot, a yellow harbor launch with 64 transparent frames](docs/pilot.png)

Steer a pilot boat through five buoy gates. Open the inspector to watch all eight headings together, then step through the animation around a fixed waterline anchor. The full source of this one-boat demo is here. No add-on, account or external service is needed.

[Get the Godot project](https://github.com/KanoKeine/breakwater-pilot/releases/download/v1.0.0/Breakwater-Pilot-1.0.zip) · [Watch 10 seconds](https://github.com/KanoKeine/breakwater-pilot/releases/download/v1.0.0/Breakwater-Pilot.mp4) · [中文说明](docs/zh-CN.md)

**[Play Buoy Run in your browser](https://kanokeine.github.io/breakwater-pilot/)** · [Offline HTML and source](https://github.com/KanoKeine/breakwater-pilot/releases/tag/buoy-run-v1.0.0)

Tap the gold rings to steer around two islands. Press V to inspect all eight headings. This standalone web example has three courses, the same free Sprat 2D boat and no installation step. The Godot project below has its own single-course demo.

## Try it

1. Download and extract the project. Open `project.godot` from the extracted folder in Godot 4.5 or later.
2. Wait for PNG import. Press F5 and tap the first yellow ring. The timer starts when you move.
3. Press V to inspect the current heading and frame. Select the north-facing thumbnail and step through its eight frames.

![The five buoys in the harbor game](docs/harbor.png)

| Action | Keys | Pointer |
| --- | --- | --- |
| Steer | WASD or arrows | Tap the water to set a destination |
| Pause or resume | Space | Pause or Go |
| Restart | R | Reset |
| Inspector | V | Inspect |
| Change heading in inspector | Left or Right | Pick a thumbnail |
| Step one frame | Up | Step |
| Hold or resume playback | Space | Stop or Loop |

## Put Sprat in your own scene

Copy the complete `harbor/vessels/sprat` folder and `harbor/helm.gd` into your project. Instance `sprite.tscn` as an AnimatedSprite2D named Boat under a Node2D. Attach this script to the parent and supply your own playable rectangle.

```gdscript
extends Node2D

const Helm = preload("res://harbor/helm.gd")
var helm = Helm.new()

func _ready() -> void:
    helm.position = Vector2(320, 240)
    helm.attach($Boat)

func _physics_process(delta: float) -> void:
    var direction := Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down")
    helm.move(direction, delta, Rect2(96, 104, 448, 308))
```

If you handle navigation yourself, call `helm.face(world_direction.angle())`. Use `Helm.to_water(screen_delta)` when converting a mouse target. The 30-degree camera foreshortens the north–south axis by half. Passing a screen angle directly can select the wrong row. The controller also adds a small tolerance near row boundaries and preserves frame progress while turning.

![Live atlas inspector with the center marked](docs/inspect.png)

## Frame layout

| Property | Value |
| --- | --- |
| Sheet | Transparent 2048 × 2048 PNG, 8 columns × 8 rows |
| Cell | 256 × 256 pixels, no trimming |
| Anchor | (128, 156) from the top left, shared by all 64 cells |
| Directions | E, SE, S, SW, W, NW, N, NE in rows 0–7 |
| Loop | Columns 0–7 at 8 fps, one second |

The 2D controller uses a waterline point, a projected velocity and rectangular boundaries. Islands and docks are background illustrations. There is no collision simulation for land. The best time lasts for one session. There is no telemetry, audio or save file.

**[Plan a sprite loop and download a CSV](https://kanokeine.github.io/breakwater-pilot/loop-planner.html)** · Try the free Sprat sheet at different speeds. The planner converts Blender frame ranges to evenly spaced samples, flags subframes and calculates the Godot playback rate. It works locally in your browser.

## Rendering your own boat

The launch was modeled in Blender and rendered with KeelFrame. Point the bow along +X, put the 3D cursor on the waterline, set eight directions at 30° elevation and 0° starting yaw, use 256 px cells, choose the 3D cursor anchor and set Y to 61%. Keep the seam key at frame 9 and export frames 1–8. [View another sheet in the free viewer](https://kanokeine-workshop.pages.dev/sprite-sheet-viewer-godot?utm_source=github&utm_medium=readme&utm_campaign=breakwater_pilot). The [KeelFrame exporter](https://kanokeine-tools-shop.fourthwall.com/products/keelframe-blender-sprite-sheet-exporter-for-godot-4?utm_source=github&utm_medium=readme&utm_campaign=breakwater_pilot) is a separate paid Blender tool we sell. We may earn revenue from purchases. This project runs independently.

## Optional fleet assets

We sell [Breakwater Fleet](https://kanokeine-tools-shop.fourthwall.com/products/breakwater-fleet-6-animated-boats-for-godot-4-blender-glb?utm_source=github&utm_medium=readme&utm_campaign=breakwater_pilot), a separate pack with six matching sprite sheets, 384 individual transparent frames and the Blender and GLB models for all six boats. You can import one boat at a time or combine the files locally to switch boats with Tab. The pack has its own artwork licence. The Sprat 2D sheet and demo code here remain free under MIT.

## Licence and testing

The [MIT licence](LICENSE) covers this demo, including the supplied Sprat 2D sheet. Retain the notice when redistributing substantial parts. The Blender source, 3D models and the other boats in the fleet are outside this release.

Tested in Godot 4.5.1 and 4.8 on macOS using the GL Compatibility renderer. The test harness checked all frame regions, frame continuity, bounds, pauses, restarts and the five gates at seven simulated input rates. No physical phone tests. Created by Kanokeine Tools with generative AI assistance. Original geometry, code and procedural harbor art. No runtime AI.
