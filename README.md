# Particles

Onboarding demo where 2000 particles morph between shapes (rocket, bolt, heart) as you swipe, driven by scroll progress. Built with Expo, react-native-skia and Reanimated. All per-frame work runs on the UI thread.

https://github.com/user-attachments/assets/48185215-0712-4c61-b374-41edf8318f89

## Run

```sh
bun install
bunx expo start
```

Open in Expo Go (`i` for the iOS simulator). No custom native modules.

## How it works

- Each shape is an `SkPath` rasterized on an offscreen surface. 2000 points are sampled from the filled area, then sorted by angle around the centroid so paired particles swirl between shapes instead of crossing.
- Rendering is a single Skia `<Canvas>` with the Atlas API: one pre-rendered glow sprite and 2000 `RSXform` transforms computed in a worklet (stagger, arced flight, idle breathing), tinted per slide with a color filter.
- The pager writes its scroll offset to a shared value and everything else derives from it.

`SHOW_FPS` in `constants.ts` toggles the FPS badge.
