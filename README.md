# 🚂 MADHU RAILWORLD 🚂

An immersive, cinematic 3D Indian Railways-themed web application dedicated to Madhu's brother—the ultimate railway fan and diligent trainspotting content creator. 

This website is custom engineered to capture the true high-tension electric speed, heavy diesel rumble, and nostalgic horn echoes of travel across the sub-continent. It stands as a physical digital cinema cabinet to frame and watch his incredible railroad adventures.

---

## 🎨 Architectural & Design Highlights

### 1. Cinematic 3D Locomotive Engine (`ThreeTrainCanvas`)
Instead of loading massive, slow GLTF files that are prone to hosting failure, the app features a **procedural, hand-crafted 3D locomotive** styled after the legendary Indian Railways **WAP-7 dual-cab High-Speed Electric Locomotive**:
- **Chassis & Pantographs**: Formulated using precise geometric primitives touching high voltage catenary lines. Emits real-time electric particle sparks at high velocities.
- **Volumetric Headlights**: High-intensity SpotLights with translucent glowing beam cones cutting through realistic volumetric climate fog.
- **Spinning bogies**: Spaced axle logs and iron wheel spikes that rotate in mathematical sync with the train speed.
- **Breathing exhaust**: Dynamic particle clouds representing pressure vents and diesel radiator smoke dispersing from roof stacks.

### 2. High-Fidelity Audio Synthesizer (`AudioEngine`)
Uses the robust **HTML5 Web Audio API** to programmatically synthesize nostalgic sounds offline without relying on bulk static `.mp3` assets:
- **Legendary Dual-Tone Horns**: Classic WAP-7 air horns harmonized by blending bimodal carrier signals (`311Hz` and `370Hz` sawtooth waves) with continuous vibrato gains.
- **Rhythmic Track "Click-Clack"**: Mechanical wheel joints colliding alternately against rail-joint clips.
- **Dynamic Chugs**: Lowpass filtered noise pressure blasts mapping to engine acceleration vectors.
- **Announcer Chime**: Iconic platform bells playing four-note bells (`C5-E5-G5-C6`) sequentially.

### 3. Interactive Level Crossing & Crossover (`FooterSection`)
Features an interactive simulation of an Indian level crossing barrier:
- Clicking the alarm activates alternate-flashing safety beacons.
- Mechanical counterweight gate poles rotate down $90^\circ$ to cover the roadway.
- Integrates a rapid bells warning synth and accelerates a side-sweeping cartoon WAP-7 express train with blue LHB passenger carriages zooming across.

### 4. Modular Compartment Cinema (`YouTubeSection`)
Pastes customized YouTube channel links or direct spotting clips. Features custom steel-blue plate frames styled after a **standard Indian Railways Coach Passenger Window**, complete with rivet decals, metal sashes, and safety grilles. Includes custom persistence to local memory (`localStorage`).

### 5. 3D Tilt Fleet Showcases (`ShowcaseSection`)
Renders interactive technical spec sheets of locomotives (WAP-7, Vande Bharat, WAG-9, and metros). Utilizes a vanilla cursor-coordinate tracker to rotate cards dynamically on a 3D perspective field with mouse glare highlights.

---

## 📂 Codebase File Tree

```bash
/
├── .env.example            # Environment configurations (Gemini, URL keys)
├── metadata.json           # Applications catalog declarations
├── package.json            # Target npm packages (Three, Motion, Lucide)
├── tsconfig.json           # TypeScript configuration
├── vite.config.ts          # Bundling engine coordinates (HMR disabled for CPU stability)
├── index.html              # Main HTML frame entry path
├── src/
│   ├── main.tsx            # Main bootloader mount
│   ├── index.css           # Global Tailwind stylesheets and font definitions
│   ├── App.tsx             # Centrally coordinate states (Intro vs. Main Site)
│   ├── types.ts            # TypeScript interface definitions
│   └── components/
│       ├── AudioEngine.ts       # Synthesized Audio oscillators
│       ├── ThreeTrainCanvas.tsx # WebGL procedural locomotive rendering
│       ├── HeroIntro.tsx        # Title reveals and station telemetry
│       ├── WelcomeSection.tsx   # Parallax clouds & Signal level toggle
│       ├── YouTubeSection.tsx   # Compartment sashes & URL parsers
│       ├── ShowcaseSection.tsx  # 3D Tilt grid catalog
│       ├── JourneySection.tsx   # Inter-station milestones timeline tracker
│       ├── GallerySection.tsx   # Drag-and-drop base64 media masonry
│       └── FooterSection.tsx    # Counterweighted boom gates & express train loops
```

---

## 🛠️ Instructions to Compiles and Runs

### Development Dev Boot
Launch the Vite server on the rigid local routing port 3000:
```bash
npm run dev
```

### Static Build compilation
To verify full typings compile and build production assets:
```bash
npm run build
```

---

*Made with 💖 for Madhu's Brother by the AI Coding Agent.*
