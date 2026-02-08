<h1 align="center">AdMotion Studio</h1>

<p align="center">
  <strong>AI-powered cinematic video ads — built with code, not clicks.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Remotion-4.0-6C47FF?style=for-the-badge&logo=react" />
  <img src="https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" />
  <img src="https://img.shields.io/badge/TypeScript-5.5-007ACC?style=for-the-badge&logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/1920×1080-Full%20HD-00C853?style=for-the-badge" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Voice-Edge%20TTS-FF6F00?style=flat-square" />
  <img src="https://img.shields.io/badge/Video-Google%20Veo%202-4285F4?style=flat-square" />
  <img src="https://img.shields.io/badge/Music-ElevenLabs-000000?style=flat-square" />
  <img src="https://img.shields.io/badge/License-MIT-green?style=flat-square" />
</p>

<br/>

> **Turn any brand's website into a cinematic video commercial — automatically.**
> Scrapes brand assets, generates AI voice-overs, composes motion graphics, and renders a production-ready MP4.

<br/>

---

<br/>

## Skills & Capabilities

### Web Scraping

Automatically extracts brand identity from any website:

- Logo detection & download (SVG, PNG)
- Product images & facility photos
- Brand copy, taglines, value propositions
- Color palette extraction

### AI Voice Generation

Multi-voice narration with scene-level control:

- **Edge TTS** — Free Azure Neural Voices (Guy, Aria, Christopher, Jenny…)
- **ElevenLabs v3** via Fal.ai — Studio-quality, ultra-realistic voices
- Per-scene voice assignment (male, female, different tones)
- Automatic duration measurement & timing sync

### AI Video Backgrounds

Cinematic clips generated from text prompts:

- **Google Veo 2** via Fal.ai — Ultra-realistic, 1080p cinematic footage
- Slow-motion playback for premium feel
- Ken Burns zoom effects on backgrounds

### AI Music

Custom background score tailored to the brand:

- **ElevenLabs Music** via Fal.ai — AI-composed tracks
- Auto fade-in / fade-out synced with video duration
- Volume ducking under voice-overs

### Motion Graphics Engine

React-based animation system powered by Remotion:

| Effect | Technique |
|--------|-----------|
| **Glassmorphism** | Frosted glass cards — `backdrop-filter: blur()` |
| **Neon Rings** | Spring-physics animated glowing circles |
| **Particles** | Floating dots with sine-wave drift |
| **Gradient Text** | CSS gradient clip on headlines |
| **Animated Counters** | Eased number interpolation (e.g. 0 → 1,000+) |
| **Card Cascades** | Staggered reveal with spring + translateX |
| **Stats Grids** | Scale-in stat blocks with spring physics |
| **Process Flows** | Connected step-by-step with animated connectors |
| **Ken Burns** | Slow zoom via CSS scale on video layers |
| **Vignette** | Radial gradient overlay for cinematic depth |
| **Light Sweep** | Animated radial blur moving across frame |
| **Crossfade** | 12-frame opacity overlap between scenes |

### Scene Architecture

Each video is built from self-contained scene components:

```
Scene Component = Background (video/gradient)
                + Overlay (dark gradient for contrast)
                + Content (glass cards, text, images, stats)
                + Effects (neon rings, particles, vignette)
```

Scenes are timed from measured voice-over durations with automatic crossfade:

```typescript
const SC = [
  {start: 0,   dur: 211},   // Scene 1 — auto-timed from VO
  {start: 199, dur: 270},   // Scene 2 — 12f overlap
  {start: 457, dur: 266},   // Scene 3
  // ...
];
```

### Audio Sync

Precise timing pipeline:

1. Generate voice-overs (one per scene, different voices)
2. Measure each `.mp3` duration with `mutagen`
3. Compute scene start/end frames with crossfade overlap
4. Output timing plan → inject into composition
5. Music auto-fades in/out to match total duration

<br/>

---

<br/>

## Pipeline

```
  ┌─────────────┐       ┌─────────────┐       ┌─────────────┐       ┌─────────────┐
  │   Website   │──────▶│   Scraper   │──────▶│  AI Engine  │──────▶│  Remotion    │
  │   URL       │       │             │       │             │       │  Renderer   │
  │             │       │  Logo       │       │  Voice-over │       │             │
  │  any-url.com│       │  Images     │       │  Music      │       │  Scenes     │──▶ MP4
  │             │       │  Colors     │       │  Video BG   │       │  Effects    │
  │             │       │  Copy       │       │  Timing     │       │  Transitions│
  └─────────────┘       └─────────────┘       └─────────────┘       └─────────────┘
```

<br/>

---

<br/>

## Quick Start

### Prerequisites

| Tool | Version | Required |
|------|---------|:--------:|
| Node.js | ≥ 18 | ✅ |
| Python | ≥ 3.10 | ✅ |
| Chrome / Chromium | latest | ✅ |
| Fal.ai API key | — | optional |

### Install & Run

```bash
git clone https://github.com/your-username/admotion-studio.git
cd admotion-studio
npm install

# Preview in browser
npm start

# Render final video
npm run build
```

<br/>

---

<br/>

## Usage — Generate a Video for Any Brand

### Step 1 — Scrape brand assets

```bash
pip install requests beautifulsoup4 edge-tts mutagen
```

```python
# scrape_brand.py
import requests
from bs4 import BeautifulSoup

url = "https://your-brand.com"
# → downloads logo, images, copy into public/
```

### Step 2 — Generate voice-overs

```python
# generate_vo.py
import edge_tts, asyncio

voices = [
    {"text": "Your opening line...",  "voice": "en-US-GuyNeural",  "file": "vo-scene1.mp3"},
    {"text": "Second scene line...",  "voice": "en-US-AriaNeural", "file": "vo-scene2.mp3"},
]

async def generate():
    for v in voices:
        await edge_tts.Communicate(v["text"], v["voice"]).save(f"public/{v['file']}")

asyncio.run(generate())
```

### Step 3 — Update composition

Edit `src/MyComp.tsx`:

```typescript
// Brand palette
const C = { primary: '#0d7a5f', accent: '#10b981', /* ... */ };

// Scene timing (from measured VO durations)
const SC = [
  {start: 0, dur: 211},
  {start: 199, dur: 270},
  // ...
];
```

### Step 4 — Render

```bash
npx remotion render MyComp --output out/your-brand.mp4 --codec h264
```

<br/>

---

<br/>

## AI Integrations

```
┌─────────────────────────────────────────────────────────────┐
│                      Fal.ai Gateway                        │
├───────────────────┬────────────────────┬────────────────────┤
│  Google Veo 2     │  ElevenLabs v3     │  ElevenLabs Music  │
│                   │                    │                    │
│  Cinematic video  │  Studio-quality    │  Custom background │
│  backgrounds      │  voice-overs       │  music             │
│                   │                    │                    │
│  fal-ai/veo2      │  fal-ai/eleven-v3  │  fal-ai/eleven/    │
│                   │                    │  music             │
└───────────────────┴────────────────────┴────────────────────┘
```

```bash
export FAL_KEY=your-key          # macOS / Linux
set FAL_KEY=your-key             # Windows
```

> **Without Fal.ai credits**, the pipeline falls back to Edge TTS (free) and reusable video/music assets.

<br/>

---

<br/>

## Project Structure

```
admotion-studio/
│
├── src/
│   ├── Root.tsx              Composition config (resolution, fps, duration)
│   ├── MyComp.tsx            Main component — scenes, effects, audio wiring
│   └── index.ts              Entry point
│
├── public/                   Generated assets (git-ignored)
├── out/                      Rendered videos (git-ignored)
│
├── package.json              Dependencies & scripts
├── tsconfig.json             TypeScript config
├── remotion.config.ts        Remotion settings
├── .gitignore
└── README.md
```

<br/>

---

<br/>

## Technical Specs

```
Resolution ····· 1920 × 1080 (Full HD)
Frame Rate ····· 30 fps
Codec ·········· H.264
Framework ······ Remotion 4.0
UI Layer ······· React 19 + TypeScript 5.5
Animations ····· spring() · interpolate() · CSS transforms
Voice Engine ··· Edge TTS (Azure Neural Voices)
Video Engine ··· Google Veo 2 (via Fal.ai)
Music Engine ··· ElevenLabs Music (via Fal.ai)
```

<br/>

---

<br/>

## Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Open Remotion Studio in browser |
| `npm run build` | Render → `out/video.mp4` |
| `npm run render` | Render with custom args |

<br/>

---

<br/>

## Contributing

1. Fork the repo
2. Create a feature branch (`git checkout -b feat/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push (`git push origin feat/amazing-feature`)
5. Open a Pull Request

<br/>

## License

MIT — Use it, fork it, ship it.

<br/>

<p align="center">
  <sub>Built with ❤️ using <a href="https://remotion.dev">Remotion</a> · <a href="https://react.dev">React</a> · <a href="https://www.typescriptlang.org">TypeScript</a></sub>
</p>
