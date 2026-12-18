# Maple Pond

[Explore Maple Pond](https://maple-pond.vercel.app/) · Built by Suman Mandal

A small voxel garden rendered in the browser. Tap the water to feed the koi, drag to turn the camera, or dive to see the pond from below. Choose a fixed time or follow your local clock. The weather menu includes mist, rain, storms, snow and blizzards.

## Run locally

From the repository root, run `python3 -m http.server 8000` and open [localhost:8000](http://localhost:8000). No build step, API keys or external assets are required.

## Controls

Use the arrow keys to look around, Space to pause, D to dive or surface, R to reset the camera, M for sound and H for help.

## Implementation

- `garden.js` constructs the landscape, trees, bridge and pagoda.
- `render.js` and `worker.js` draw and cache the setting using a software rasterizer.
- `life.js` animates the koi, ducks and water.
- `app.js` handles weather, lighting, sound and input.

Inspired by [The Pond by Egret](https://the-pond-rho.vercel.app/). The Chelsea Market typeface is distributed under the [SIL Open Font License](chelsea-license.txt).
