# QuickTarget

QuickTarget is the vehicle-and-ship targeting feature extracted from **Full Speed Ahead**. It contains no token movement, rotation, hover, thruster, trail, or vehicle-sheet cosmetic code.

## Features

- Works only when the attacking token's actor type is `vehicle`.
- Press **T** with a vehicle selected to show targets and weapon ranges.
- Press **T** while hovering a token to target it immediately.
- Optional double right-click targeting.
- Private chat cards list attacks currently in range.
- Range templates for vehicle weapons.
- Supports Foundry VTT v10 through v14, preserving the legacy v10/v11 code path while using current APIs when available.
- Safely coexists with Full Speed Ahead. If both modules are active, QuickTarget enters cooperative mode and suppresses its duplicate input/UI handlers.

## Install

Use this manifest URL in Foundry:

```text
https://github.com/OpenKyle/QuickTarget/releases/latest/download/module.json
```

## Scope

QuickTarget targets any visible token, friendly or hostile, but the acting token must be a D&D 5e vehicle actor. “Ship” actors represented as D&D 5e vehicles are supported.
