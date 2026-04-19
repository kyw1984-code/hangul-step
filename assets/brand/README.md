# Brand Assets

**Placeholder SVGs** — replace with professionally designed PNGs before launch.

## Files

| File | Use | Target size |
|------|-----|-------------|
| `icon.svg` | App icon (all platforms) | 1024×1024 PNG |
| `splash.svg` | Splash screen | 1284×2778 (iPhone 15 Pro Max) + scaled variants |

## Converting to PNG

App Store / Play Store require PNG, not SVG. Use any of:

```bash
# Option 1: Inkscape (CLI)
inkscape icon.svg --export-type=png --export-width=1024 -o icon.png

# Option 2: rsvg-convert
rsvg-convert -w 1024 icon.svg -o icon.png

# Option 3: ImageMagick
magick -background none -size 1024x1024 icon.svg icon.png

# Option 4: Figma / online SVG-to-PNG
```

Place the generated PNGs at:
- `assets/images/icon.png` (1024×1024)
- `assets/images/splash-icon.png` (512×512 recommended for Expo splash plugin)
- `assets/images/android-icon-foreground.png` + `-background.png` + `-monochrome.png` (Android adaptive)
- `assets/images/favicon.png` (48×48)

`app.json` already references these paths — no config change needed once PNGs land.

## Brand tokens (must match `constants/palette.ts`)

- Primary: `#2b55e0` (brand 600)
- Gradient top: `#3b6bff` (brand 500)
- Accent (gold tick): `#ffc857`
- Splash background: `#eef4ff` (brandBg on light)

## Typography on assets

"한" (hangul) is rendered in a Korean-friendly system font. Designer should swap to Pretendard SemiBold or similar when producing final PNGs.
