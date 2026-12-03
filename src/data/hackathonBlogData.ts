import nasaImg from '../assets/nasa.jpeg'
import nasa1Img from '../assets/nasa1.jpeg'
import nasa2Img from '../assets/nasa2.jpeg'
import talaverdeArt from '../assets/card-talaverde.jpg'

export interface HackathonChapter {
  number: string
  title: string
  timing?: string
  image?: string
  imageCaption?: string
  paragraphs: string[]
  /** Optional checklist shown after the paragraphs */
  bullets?: string[]
  /** Optional code sample shown after the paragraphs */
  code?: { lang: string; content: string }
  keyHighlight?: string
}

export interface HackathonBlogPost {
  id: string
  title: string
  subtitle: string
  date: string
  displayDate: string
  timeBadge: string
  readTime: string
  location: string
  author: {
    name: string
    role: string
    affiliation: string
  }
  heroImage?: string
  heroCaption?: string
  excerpt: string
  stats?: { label: string; value: string }[]
  tags: string[]
  chapters: HackathonChapter[]
  keyTakeaway: string
  quote?: {
    text: string
    attribution: string
  }
}

export type BlogPost = HackathonBlogPost

const author = {
  name: 'Ivan Louie Malicsi',
  role: 'Full-Stack Developer & CS Student',
  affiliation: 'Full-Stack Developer · CS Student',
}

export const singleHackathonBlog: HackathonBlogPost = {
  id: 'tala-verde-hackathon',
  title: 'NASA Space Apps Challenge: Building Tala Verde in 48 Hours',
  subtitle:
    'From raw satellite telemetry to a live environmental intelligence platform — the complete, unfiltered 48-hour journey of Team Tala Verde at Ateneo de Davao.',
  date: 'October 4–6, 2025',
  displayDate: 'Oct 2025',
  timeBadge: 'Official Hackathon Chronicle',
  readTime: '7 min read',
  location: 'Ateneo de Davao University · Davao City, Philippines',
  author: {
    name: 'Ivan Louie Malicsi',
    role: 'Full-Stack Developer & Telemetry Lead',
    affiliation: 'Team Tala Verde · Ateneo de Davao University',
  },
  heroImage: nasa2Img,
  heroCaption:
    'Team Tala Verde on the main presentation stage delivering our live defense at the NASA Space Apps Challenge Davao pitch session.',
  excerpt:
    'When the 48-hour countdown commenced, 30+ engineering squads were tasked with building software from NASA open Earth observation data. This is the story of how our team built Tala Verde, survived a 2:30 AM architecture pivot, and delivered under high pressure.',
  stats: [
    { label: 'Sprint Duration', value: '48 Hours' },
    { label: 'Team Size', value: '6 Engineers' },
    { label: 'Milestone', value: 'Live Working Demo' },
    { label: 'Git Hygiene', value: '0 Merge Conflicts' },
  ],
  tags: [
    'NASA Space Apps',
    'Tala Verde',
    'Space Apps Davao',
    'FastAPI',
    'React',
    'Earth Observation',
    'NDVI Telemetry',
    'Ateneo de Davao',
  ],
  chapters: [
    {
      number: '01',
      title: 'Ignition & The 6-Person Squad',
      timing: 'Friday · 06:00 PM — Opening Ceremony',
      image: nasa1Img,
      imageCaption:
        'Early sprint alignment: mapping user stories, telemetry APIs, and component wireframes.',
      paragraphs: [
        'Six university peers assembled under the moniker "Team Tala Verde" (Green Star). Entering the hackathon floor at Ateneo de Davao, the air was electric with thirty competing engineering squads, stacks of energy drinks, and the challenge rubric laid down by NASA coordinators: scientific accuracy, technical feasibility, impact, and user experience.',
        'We evaluated NASA’s open challenges and zeroed in on Earth Observation. In Mindanao and across the Philippines, agricultural communities and environmental planners frequently suffer from microclimate anomalies, vegetative stress, and unchecked land degradation, yet access to actionable satellite data remains locked behind specialized GIS tooling and multi-gigabyte files. Our mission became clear: democratize satellite intelligence so any local farmer or planner can monitor vegetation health in three taps.',
      ],
      keyHighlight:
        'The objective was never just to display pretty satellite maps. It was to translate complex multispectral band mathematics into actionable warnings.',
    },
    {
      number: '02',
      title: 'The System Architecture & Midnight Pivot',
      timing: 'Saturday · 02:30 AM — The Deep Space Build',
      image: nasaImg,
      imageCaption:
        'The 02:30 AM sprint: mechanical keyboards clicking in rhythm, hunting memory leaks and rewriting the ingestion pipeline.',
      paragraphs: [
        'Our initial design attempted to download raw Landsat-8 and Sentinel-2 GeoTIFF tiles and parse raster matrices directly on the client with browser JavaScript. At 01:45 AM, reality struck: Chrome tabs were consuming over 1.6GB of memory, and mobile viewports were completely freezing.',
        'With 28 hours remaining, we made the high-stakes call to halt frontend work and execute a radical architecture pivot. We split the codebase into a dedicated Python/FastAPI microservice utilizing rasterio and numpy on the server. The microservice ingests NASA EarthData bounding boxes, computes Normalized Difference Vegetation Index (NDVI) matrices in memory, and serializes lightweight vector contours and cached GeoJSON tiles.',
        'By 03:15 AM, the pipeline was operational. Map load times plummeted from 8.2 seconds to under 340 milliseconds, delivering silky 60 FPS pan-and-zoom rendering across all test devices.',
      ],
      keyHighlight:
        'Recognizing an architectural dead-end at 2:00 AM and pivoting decisively made the difference between a crash on stage and a high-velocity demo.',
    },
    {
      number: '03',
      title: 'The Mentor Gauntlet — Defending Scientific Rigor',
      timing: 'Saturday · 02:00 PM — Technical Audit',
      paragraphs: [
        'Saturday afternoon brought the mentor review gauntlet. A panel of academic researchers, GIS specialists, and software mentors audited our working prototype. They drilled down on real-world edge cases: "How do you handle cloud shadows over Mount Apo? If cloud cover skews NDVI reflectance, won\'t you show false drought alerts?"',
        'Because tropical satellite imagery over the Philippines is notoriously cloud-dense, this was a vital critique. We integrated NASA QA (Quality Assessment) bitmasks into our ingestion worker, filtering out cloud-contaminated pixels and interpolating with rolling 14-day median baselines. When a mentor tested our platform against a cloudy typhoon corridor, the system gracefully displayed confidence intervals rather than misleading scores.',
      ],
      keyHighlight:
        '"Software handling planetary data requires humility: communicating uncertainty and confidence intervals is far more trustworthy than pretending data is flawless."',
    },
    {
      number: '04',
      title: '300 Seconds on the Clock — The Stage Defense',
      timing: 'Sunday · 03:00 PM — Live Pitch & Demonstration',
      image: nasa2Img,
      imageCaption:
        'Delivering our live product defense and technical architecture presentation to the judging panel.',
      paragraphs: [
        'Every seasoned hackathon builder warns against doing live software demonstrations on congested venue Wi-Fi. We chose to do it anyway.',
        'Stepping onto the stage before the judging panel with 300 seconds on the clock, we opened with the human narrative: a local agricultural cooperative trying to anticipate vegetative distress before harvest season. With hands steady, we navigated to the live Tala Verde platform, selected a polygon across the Davao watershed, and triggered live satellite telemetry calculation.',
        'The vector contours rendered in 380 milliseconds. The judges leaned forward, probing our API rate-limiting strategy, data privacy boundaries, and offline caching feasibility for rural areas without stable 4G connectivity.',
      ],
      keyHighlight:
        'A working live product speaks louder than forty slides. The judges remembered how the software felt in real time.',
    },
    {
      number: '05',
      title: 'Constellation & What 48 Hours Taught Us',
      timing: 'Sunday · 08:00 PM — Final Pitch & Reflections',
      image: talaverdeArt,
      imageCaption:
        'Tala Verde ("Green Star") — telemetry intelligence for planetary resilience.',
      paragraphs: [
        'Win or not, our team walked away with something no scoreboard can capture: an intense shared experience, battle-tested technical skills, and proof that six passionate students from Davao can tackle a complex engineering challenge built for planetary scale.',
        'Beyond any accolades, the true triumph was the engineering velocity. Across 48 continuous hours, six teammates produced over 100 Git commits across separate branches with zero merge conflicts, supported one another through exhaustion, and transformed raw research ideas into an intuitive, production-grade application.',
        'Tala Verde demonstrated that a dedicated group of undergraduate developers from Davao can collaborate under extreme pressure and build technology meant for real-world impact.',
      ],
    },
  ],
  keyTakeaway:
    'Great engineering under pressure is fundamentally an exercise in collective trust, decisive architectural pivots, and relentless user empathy. We built fast, adapted without ego, and looked up.',
  quote: {
    text: 'We did not wait for certainty. We built, shared, and looked up.',
    attribution: 'Team Tala Verde · NASA Space Apps Challenge Davao',
  },
}

const shaderPost: BlogPost = {
  id: 'first-shader-react-three-fiber',
  title: 'Your First Custom Shader in React Three Fiber',
  subtitle:
    'Vertex and fragment shaders explained without the math wall: GLSL basics, uniforms, varyings, mouse interaction and how to debug code that has no console.',
  date: 'November 18, 2026',
  displayDate: 'Nov 2026',
  timeBadge: 'Guide · 3D',
  readTime: '10 min read',
  location: 'Davao City, Philippines',
  author,
  excerpt:
    'Built-in Three.js materials get you far, but the moment you want a surface that ripples, glows or reacts to the cursor, you need to write a shader. This guide walks through one from an empty file to an interactive surface.',
  tags: ['Three.js', 'React Three Fiber', 'GLSL', 'WebGL', 'Shaders'],
  chapters: [
    {
      number: '01',
      title: 'Two small programs on the GPU',
      paragraphs: [
        'A shader material is two programs. The vertex shader runs once per vertex and decides where each point of the mesh ends up on screen. The fragment shader runs once per pixel the mesh covers and decides its color.',
        'Both run in parallel on the GPU, thousands at a time. That is why they are fast, and also why they cannot talk to each other directly. Data flows one way: from JavaScript into the shaders, and from the vertex shader into the fragment shader.',
      ],
      bullets: [
        'JavaScript sends geometry (positions, UVs, normals) and uniforms to the GPU.',
        'The vertex shader moves each vertex and writes gl_Position.',
        'The GPU fills in the triangles between vertices (rasterization).',
        'The fragment shader colors every covered pixel and writes the final color.',
      ],
      keyHighlight:
        'Think of the vertex shader as "where" and the fragment shader as "what color". Everything else is plumbing between the two.',
    },
    {
      number: '02',
      title: 'GLSL in five minutes',
      paragraphs: [
        'GLSL looks like C, with a few rules that trip up JavaScript developers. It is strictly typed, so 1 and 1.0 are different types, and mixing them is a compile error. Vectors are built in, and you can read their parts in any order with swizzling: color.rgb, position.xy or even uv.yx.',
        'Most effects come from a handful of built-in functions. Learn these and you can read most shader snippets you find online.',
      ],
      bullets: [
        'mix(a, b, t) blends between a and b. t = 0.0 gives a, t = 1.0 gives b.',
        'smoothstep(edge0, edge1, x) produces a soft 0-to-1 ramp, perfect for soft edges and glows.',
        'sin(x) and cos(x) create waves and loops. Feed them time to animate.',
        'clamp(x, min, max) keeps a value in range, and fract(x) keeps only the decimal part for repeating patterns.',
        'length(v) and distance(a, b) give you circles and radial gradients.',
      ],
    },
    {
      number: '03',
      title: 'Uniforms and varyings',
      paragraphs: [
        'Uniforms are values you send from JavaScript. They are the same for every vertex and pixel in a frame: time, mouse position, a color. Varyings are values the vertex shader computes per vertex and hands to the fragment shader, which receives them smoothly interpolated across each triangle.',
        'In the example below, uTime is a uniform that animates the wave, and vUv is a varying that carries texture coordinates so the fragment shader can paint a gradient. The u and v prefixes are only a naming convention, but they make it obvious where a value came from.',
      ],
      code: {
        lang: 'glsl',
        content: `// vertex.glsl
uniform float uTime;
varying vec2 vUv;
varying float vWave;

void main() {
  vUv = uv;
  vec3 p = position;
  float wave = sin(p.x * 4.0 + uTime) * 0.15;
  p.z += wave;
  vWave = wave;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}

// fragment.glsl
varying vec2 vUv;
varying float vWave;

void main() {
  vec3 low  = vec3(0.35, 0.34, 0.84);
  vec3 high = vec3(0.95, 0.95, 0.97);
  vec3 color = mix(low, high, vUv.y + vWave);
  gl_FragColor = vec4(color, 1.0);
}`,
      },
    },
    {
      number: '04',
      title: 'Wiring it into React',
      paragraphs: [
        'In React Three Fiber you attach a shaderMaterial to a mesh and pass the uniforms object once. Then useFrame updates uTime every frame. Mutate the uniform through a ref instead of React state: state would re-render the component 60 times a second for no reason.',
        'Create the uniforms object with useMemo. If you create it inline, React makes a new object on every render and Three.js loses track of the values you were updating.',
        'Give the plane enough segments (the last two arguments of planeGeometry). A vertex shader can only move vertices that exist, so a 1×1 plane will not wave at all.',
      ],
      code: {
        lang: 'tsx',
        content: `import vertex from './vertex.glsl?raw'
import fragment from './fragment.glsl?raw'

function Wave() {
  const mat = useRef<THREE.ShaderMaterial>(null)
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), [])

  useFrame((_, delta) => {
    if (mat.current) mat.current.uniforms.uTime.value += delta
  })

  return (
    <mesh rotation-x={-0.4}>
      <planeGeometry args={[3, 2, 64, 64]} />
      <shaderMaterial
        ref={mat}
        uniforms={uniforms}
        vertexShader={vertex}
        fragmentShader={fragment}
      />
    </mesh>
  )
}`,
      },
    },
    {
      number: '05',
      title: 'Make it react to the cursor',
      paragraphs: [
        'Interaction is just another uniform. React Three Fiber exposes the pointer in useFrame as state.pointer, already normalized from -1 to 1 on both axes. Pass it into a uMouse uniform and use distance() in the shader to push the surface near the cursor.',
        'Do not copy the raw pointer straight in. Easing toward it each frame (a lerp) makes the surface feel heavy and physical instead of twitchy.',
      ],
      code: {
        lang: 'tsx',
        content: `const uniforms = useMemo(
  () => ({ uTime: { value: 0 }, uMouse: { value: new THREE.Vector2() } }),
  [],
)

useFrame((state, delta) => {
  const u = mat.current?.uniforms
  if (!u) return
  u.uTime.value += delta
  // Ease 10% of the way toward the pointer every frame
  u.uMouse.value.lerp(state.pointer, 0.1)
})`,
      },
      keyHighlight:
        'A lerp factor between 0.05 and 0.15 is a good starting range. Lower feels heavier, higher feels snappier.',
    },
    {
      number: '06',
      title: 'Debugging and performance',
      paragraphs: [
        'Shaders have no console. The standard trick is to output the value you are curious about as a color: gl_FragColor = vec4(vUv, 0.0, 1.0) shows your UVs as a red-green gradient. If a value should be between 0 and 1 and the screen is pure white, it is probably much larger than you think.',
        'Compile errors show up in the browser console with a line number from the shader source. Keeping shaders in separate .glsl files (Vite imports them as strings with ?raw) makes those line numbers match something you can open.',
      ],
      bullets: [
        'Cap the pixel ratio with <Canvas dpr={[1, 2]}>. High-density phone screens can otherwise render three or four times more pixels than needed.',
        'Use only as many geometry segments as the effect needs. 64×64 is plenty for a gentle wave.',
        'Do expensive math in the vertex shader when you can, since it runs far fewer times than the fragment shader.',
        'Pause the render loop when the canvas is off screen (frameloop="demand" or an IntersectionObserver).',
      ],
    },
  ],
  keyTakeaway:
    'Start with one uniform and one varying. Once a plane waves on screen, every fancier effect is the same pattern with more math, plus a little care for performance.',
}

const wasmSqlitePost: BlogPost = {
  id: 'sqlite-in-the-browser-wasm',
  title: 'Running SQLite in the Browser with WebAssembly',
  subtitle:
    'A real SQL database with no server: how WebAssembly makes it possible, how to load it without slowing your page, where to keep the data and the gotchas worth knowing upfront.',
  date: 'September 9, 2026',
  displayDate: 'Sep 2026',
  timeBadge: 'Guide · Web',
  readTime: '10 min read',
  location: 'Davao City, Philippines',
  author,
  excerpt:
    'SQLite is written in C. WebAssembly lets the browser run compiled C at near-native speed. Put the two together and you get a full SQL engine inside a tab, with no backend to host and no data leaving the device.',
  tags: ['WebAssembly', 'SQLite', 'sql.js', 'OPFS', 'Web Workers'],
  chapters: [
    {
      number: '01',
      title: 'Why put a database in the browser?',
      paragraphs: [
        'Learning tools, offline-first apps and data playgrounds all benefit from running queries locally. Results come back instantly, the app keeps working without internet, and there is no server bill.',
        'Projects like sql.js and the official SQLite WebAssembly build compile the real SQLite source to a .wasm file. You are not using a lookalike: joins, indexes, transactions, CTEs and window functions behave exactly as they do on a server.',
      ],
      bullets: [
        'SQL learning sites where every visitor gets their own sandbox database.',
        'Offline-first apps that sync to a server later.',
        'Tools that analyze a CSV or a .db file the user drops in, without uploading it anywhere.',
      ],
    },
    {
      number: '02',
      title: 'How WebAssembly runs C code',
      paragraphs: [
        'WebAssembly is a compact binary format that browsers can compile and run close to native speed. A toolchain such as Emscripten compiles C into a .wasm module plus a JavaScript "glue" file that loads it and exposes friendly functions.',
        'The module gets its memory as one large ArrayBuffer. SQLite thinks it is reading and writing normal memory, and the glue code copies query results out into JavaScript arrays for you.',
      ],
      keyHighlight:
        'The .wasm binary is much larger than a typical script, so treat it like a heavy feature: load it only when the user actually needs the database.',
    },
    {
      number: '03',
      title: 'Loading the engine',
      paragraphs: [
        'The library ships as a JavaScript loader plus a .wasm binary. The loader needs to know where the binary lives, which is what locateFile is for. Serve the .wasm file from your public folder so your bundler copies it untouched.',
        'Wrap the whole thing in a dynamic import() so the database code is split into its own chunk and only downloads when the user opens the feature.',
      ],
      code: {
        lang: 'ts',
        content: `let dbPromise: Promise<import('sql.js').Database> | null = null

export function getDb() {
  dbPromise ??= (async () => {
    const { default: initSqlJs } = await import('sql.js')
    const SQL = await initSqlJs({ locateFile: (file) => '/wasm/' + file })
    const db = new SQL.Database()
    db.run('CREATE TABLE notes (id INTEGER PRIMARY KEY, body TEXT)')
    return db
  })()
  return dbPromise
}

const db = await getDb()
db.run('INSERT INTO notes (body) VALUES (?)', ['hello wasm'])
const [result] = db.exec('SELECT * FROM notes')
console.log(result.columns, result.values)`,
      },
    },
    {
      number: '04',
      title: 'Keep heavy queries off the main thread',
      paragraphs: [
        'A WebAssembly call is synchronous. A slow query on the main thread blocks scrolling, typing and animations until it finishes. Move the database into a Web Worker and talk to it with postMessage: the UI stays responsive and you can show a loading state while the query runs.',
        'Give every request an id so you can match answers to questions when several queries are in flight at once.',
      ],
      code: {
        lang: 'ts',
        content: `// db.worker.ts
self.onmessage = async (e: MessageEvent<{ id: number; sql: string; params?: unknown[] }>) => {
  const { id, sql, params } = e.data
  try {
    const db = await getDb()
    const rows = db.exec(sql, params as never)
    self.postMessage({ id, rows })
  } catch (err) {
    self.postMessage({ id, error: String(err) })
  }
}

// main thread
const worker = new Worker(new URL('./db.worker.ts', import.meta.url), { type: 'module' })`,
      },
    },
    {
      number: '05',
      title: 'Making data survive a refresh',
      paragraphs: [
        'By default the database lives in memory and disappears when the tab closes. You have two main options for keeping it.',
      ],
      bullets: [
        'Export and save: call db.export() to get the whole database as bytes, store them in IndexedDB, and load them back with new SQL.Database(bytes) on startup. Simple, and fine for small databases.',
        'Origin Private File System (OPFS): the official SQLite WebAssembly build can store the database as a real file in a private, per-site file system. Changes are written incrementally, so it scales to much larger data. It runs inside a worker.',
        'Some OPFS modes need SharedArrayBuffer, which requires your server to send cross-origin isolation headers (COOP and COEP). The "opfs-sahpool" mode avoids that requirement.',
      ],
    },
    {
      number: '06',
      title: 'Gotchas worth knowing upfront',
      paragraphs: [
        'Most surprises come from forgetting that this is C code with manual memory management under the hood.',
      ],
      bullets: [
        'Prepared statements hold memory until you call stmt.free(). In a loop, forgetting this slowly leaks memory.',
        'db.exec returns an array of result sets, one per statement, each with columns and values arrays rather than objects.',
        'Use ? placeholders for every value, even in the browser. It prevents quoting bugs and builds the habit you need on a real server.',
        'Storage is per origin and the browser may evict it under pressure. Ask for navigator.storage.persist() if the data matters.',
      ],
      code: {
        lang: 'ts',
        content: `const stmt = db.prepare('SELECT body FROM notes WHERE id > ?')
try {
  stmt.bind([10])
  while (stmt.step()) console.log(stmt.getAsObject())
} finally {
  stmt.free()
}`,
      },
    },
  ],
  keyTakeaway:
    'WebAssembly turns "needs a server" into "runs in a tab". Load it lazily, run it in a worker, free your statements, and pick a persistence strategy before your users lose their data.',
}

const tactilePost: BlogPost = {
  id: 'tactile-ui-springs',
  title: 'Making UI Feel Tactile: Springs, Not Durations',
  subtitle:
    'Why some interfaces feel physical and others feel like slideshows, and the motion rules that close the gap: instant feedback, springs, gestures, performance and reduced motion.',
  date: 'July 14, 2026',
  displayDate: 'Jul 2026',
  timeBadge: 'Guide · UI',
  readTime: '9 min read',
  location: 'Davao City, Philippines',
  author,
  excerpt:
    'Tactile UI is mostly about honesty: things should respond the instant you touch them, move like they have weight, follow your finger, and settle instead of stopping dead.',
  tags: ['Motion', 'Framer Motion', 'CSS', 'Accessibility', 'UX'],
  chapters: [
    {
      number: '01',
      title: 'Respond on press, not on release',
      paragraphs: [
        'A physical button moves the moment your finger lands on it. Most web buttons do nothing until the click completes. Adding a small scale-down on press (around 0.96) gives instant feedback and makes the whole interface feel faster, even though nothing actually got faster.',
        'The same idea applies to everything you can touch: list rows that highlight on press, cards that dip slightly, toggles that start moving before you let go.',
      ],
      keyHighlight:
        'Feedback within about 100 milliseconds feels instant. Anything slower and people start wondering whether their tap registered.',
    },
    {
      number: '02',
      title: 'Springs instead of fixed durations',
      paragraphs: [
        'A 300ms ease-out always takes 300ms, no matter how far the element moves or whether it was interrupted halfway. A spring is described by physical properties instead. It keeps its current velocity when you interrupt it, so a drawer you flick open and then flick closed reverses smoothly instead of snapping.',
      ],
      code: {
        lang: 'tsx',
        content: `import { motion, useReducedMotion } from 'framer-motion'

export function TactileButton(props: React.ComponentProps<typeof motion.button>) {
  const reduce = useReducedMotion()
  return (
    <motion.button
      whileTap={reduce ? undefined : { scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      {...props}
    />
  )
}`,
      },
    },
    {
      number: '03',
      title: 'Tuning a spring',
      paragraphs: [
        'Three numbers describe most springs. You rarely need to touch more than two of them.',
      ],
      bullets: [
        'Stiffness: how strongly the spring pulls toward its target. Higher feels snappier. 300 to 500 suits buttons and toggles.',
        'Damping: how quickly the motion loses energy. Low damping overshoots and wobbles, high damping settles without bouncing. 25 to 35 is a calm default.',
        'Mass: how heavy the element feels. Raise it slightly for large panels and sheets so they feel substantial.',
        'A little overshoot on entry feels alive. On exit, skip it: things leaving the screen should get out of the way.',
      ],
    },
    {
      number: '04',
      title: 'Let gestures carry momentum',
      paragraphs: [
        'Dragging is where tactile UI really shows. A bottom sheet should follow your finger exactly, stretch a little past its limits (rubber-banding), and decide what to do based on how fast you let go, not only where.',
        'Framer Motion gives you the release velocity in onDragEnd, which makes a "flick to dismiss" check simple.',
      ],
      code: {
        lang: 'tsx',
        content: `<motion.div
  drag="y"
  dragConstraints={{ top: 0, bottom: 0 }}
  dragElastic={0.2}
  onDragEnd={(_, info) => {
    const flicked = info.velocity.y > 500
    const draggedFar = info.offset.y > 120
    if (flicked || draggedFar) onClose()
  }}
/>`,
      },
    },
    {
      number: '05',
      title: 'Animate the cheap properties',
      paragraphs: [
        'Browsers can animate transform and opacity on the compositor without recalculating layout. Animating width, height, top or left forces layout on every frame, and that is where most janky animations come from.',
      ],
      bullets: [
        'Fake size changes with scale and position changes with translate.',
        'Use will-change: transform only on elements that are about to animate. Applying it everywhere wastes memory.',
        'For layout changes you cannot avoid, Framer Motion\'s layout prop measures the change and animates it with transforms for you.',
        'Test on a mid-range phone. A laptop hides most performance problems.',
      ],
      keyHighlight: 'If an animation stutters, check which property it animates before you blame the library.',
    },
    {
      number: '06',
      title: 'Sound and haptics, carefully',
      paragraphs: [
        'Subtle sounds and vibration can make a web app feel closer to a native one. The Vibration API (navigator.vibrate) works in Chrome on Android but not in Safari on iOS, so treat it as a bonus, never as the only feedback.',
        'Keep sounds short and quiet, play them only after a user interaction, and always provide a mute option that is remembered between visits.',
      ],
    },
    {
      number: '07',
      title: 'Respect reduced motion',
      paragraphs: [
        'Some people get dizzy or nauseous from large movement. Operating systems expose a "reduce motion" setting, and CSS reads it through the prefers-reduced-motion media query. When it is on, replace slides and zooms with quick fades. The interface should still give feedback, just without travel.',
      ],
      code: {
        lang: 'css',
        content: `@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}`,
      },
    },
  ],
  keyTakeaway:
    'Instant feedback, spring physics, momentum-aware gestures, compositor-friendly properties and a reduced-motion fallback. Those rules cover most of what makes an interface feel tactile.',
}

const aiKeyPost: BlogPost = {
  id: 'ai-features-without-leaking-keys',
  title: 'Shipping an AI Feature Without Leaking Your API Key',
  subtitle:
    'The most common mistake in AI side projects, why environment variables alone do not fix it, and how to build a small, safe proxy with streaming, limits and sensible handling of model output.',
  date: 'April 22, 2026',
  displayDate: 'Apr 2026',
  timeBadge: 'Guide · AI',
  readTime: '10 min read',
  location: 'Davao City, Philippines',
  author,
  excerpt:
    'If your frontend calls an AI provider directly, your API key is in the browser, and anyone can open DevTools and copy it. The fix is a thin server between your app and the model, plus a few habits that keep it safe and affordable.',
  tags: ['AI', 'LLM', 'Security', 'Serverless', 'Vite'],
  chapters: [
    {
      number: '01',
      title: 'Why .env is not enough',
      paragraphs: [
        'Putting the key in a .env file keeps it out of Git, which is good. But in Vite, any variable starting with VITE_ is inlined into the JavaScript bundle at build time. Other frontend tools do the same with their own prefixes. Once it is in the bundle, it is public.',
        'Leaked AI keys get found and abused quickly, and the bill goes to whoever owns the key.',
      ],
      keyHighlight: 'Rule of thumb: if the browser can read a secret, so can every visitor.',
    },
    {
      number: '02',
      title: 'Put a small proxy in between',
      paragraphs: [
        'Create one server endpoint (a serverless function is enough) that holds the key in a server-side environment variable. The browser sends the user\'s prompt to your endpoint, and your endpoint calls the provider. The key never leaves the server.',
        'The proxy is also the right place to fix the system prompt, the model and the output limit, so a visitor cannot change them from the browser.',
      ],
      code: {
        lang: 'ts',
        content: `// api/chat.ts: runs on the server, never in the browser
export default async function handler(req: Request) {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 })

  const { prompt } = await req.json().catch(() => ({}))
  if (typeof prompt !== 'string' || prompt.length === 0 || prompt.length > 2000) {
    return new Response('Invalid prompt', { status: 400 })
  }

  const upstream = await fetch(process.env.AI_API_URL!, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + process.env.AI_API_KEY,
    },
    body: JSON.stringify({ prompt, max_tokens: 500, stream: true }),
  })

  if (!upstream.ok) {
    console.error('AI provider error', upstream.status, await upstream.text())
    return new Response('The assistant is unavailable right now.', { status: 502 })
  }
  return new Response(upstream.body, { headers: { 'Content-Type': 'text/event-stream' } })
}`,
      },
    },
    {
      number: '03',
      title: 'Guard the endpoint too',
      paragraphs: [
        'A proxy hides the key, but anyone can still call your endpoint and spend your quota. A few cheap protections go a long way.',
      ],
      bullets: [
        'Validate and cap the input size, as in the example above.',
        'Rate limit per IP address or per signed-in user, for example a few requests per minute.',
        'Only accept requests from your own site (check the Origin header) and require sign-in for anything expensive.',
        'Set a monthly spending limit or budget alert with your AI provider.',
        'Log provider errors on the server, and return a short, friendly message to the client instead of the raw error.',
      ],
    },
    {
      number: '04',
      title: 'Stream the response',
      paragraphs: [
        'Model responses can take several seconds. Most providers support streaming, and passing the upstream body straight through lets the browser show text as it arrives. Users perceive a streamed answer as much faster, even when the total time is the same.',
        'Pair it with an AbortController so the user can cancel a long answer, and so you stop paying for tokens nobody will read.',
      ],
      code: {
        lang: 'ts',
        content: `const controller = new AbortController()

const res = await fetch('/api/chat', {
  method: 'POST',
  body: JSON.stringify({ prompt }),
  signal: controller.signal,
})

const reader = res.body!.getReader()
const decoder = new TextDecoder()
while (true) {
  const { value, done } = await reader.read()
  if (done) break
  appendToMessage(decoder.decode(value, { stream: true }))
}

// Wire this to a "Stop" button
// controller.abort()`,
      },
    },
    {
      number: '05',
      title: 'Treat model output as untrusted',
      paragraphs: [
        'A model repeats and transforms whatever it is given, including text a malicious user crafted to change its behavior (prompt injection). Plan as if the output could contain anything.',
      ],
      bullets: [
        'Never insert model output with innerHTML or dangerouslySetInnerHTML. Render it as text, or sanitize Markdown output before displaying it.',
        'Do not put secrets or private data in the system prompt. Assume users can get the model to reveal it.',
        'If the model can trigger actions (send an email, write to a database), validate every action on the server and ask the user to confirm anything destructive.',
      ],
      keyHighlight: 'The model is a helpful text generator, not a security boundary. Your server code is the security boundary.',
    },
    {
      number: '06',
      title: 'Keep it fast and affordable',
      paragraphs: [
        'Cost and speed mostly come from how many tokens you send and receive. Small changes add up quickly once real people use the feature.',
      ],
      bullets: [
        'Set a maximum output length on every request.',
        'Send only the conversation history the model needs, not the entire chat.',
        'Cache answers to common questions instead of asking the model again.',
        'Show clear loading, error and empty states so people do not resend the same prompt.',
      ],
    },
  ],
  keyTakeaway:
    'Keys live on the server, inputs get validated, endpoints get rate limited, output is treated as untrusted, and responses stream. That is the minimum for an AI feature that is safe to share publicly.',
}

const awsNotesPost: BlogPost = {
  id: 'aws-fundamentals-study-notes',
  title: 'AWS Fundamentals: My Study Notes as an Aspiring Cloud Architect',
  subtitle:
    'The concepts I am learning first, from regions and IAM to the core services, static hosting and the Well-Architected Framework, written for frontend developers starting the same path.',
  date: 'January 27, 2026',
  displayDate: 'Jan 2026',
  timeBadge: 'Notes · Cloud',
  readTime: '11 min read',
  location: 'Davao City, Philippines',
  author,
  excerpt:
    'I am currently studying AWS on the way to becoming a Cloud Architect. These are the fundamentals that made everything else click, collected in one place so you do not have to piece them together from a dozen tabs.',
  tags: ['AWS', 'Cloud', 'IAM', 'S3', 'CloudFront', 'Learning'],
  chapters: [
    {
      number: '01',
      title: 'Regions, Availability Zones and edge locations',
      paragraphs: [
        'A Region is a geographic area, like Asia Pacific (Singapore). Each Region contains multiple Availability Zones: separate data centers with independent power and networking, close enough for fast connections between them.',
        'Spreading a workload across more than one Availability Zone is the first step toward high availability. If one zone has an outage, the others keep serving traffic.',
        'Edge locations are a third layer: many smaller sites around the world that CloudFront uses to cache content close to users.',
      ],
      bullets: [
        'Pick a Region close to your users for lower latency.',
        'Check that the services you need are available in that Region, and compare prices, since they differ between Regions.',
        'Some rules require data to stay in a specific country, which also decides the Region.',
      ],
    },
    {
      number: '02',
      title: 'The shared responsibility model',
      paragraphs: [
        'AWS secures the cloud itself: hardware, facilities and the underlying network. You secure what you put in the cloud: your data, who can access it, and how your services are configured.',
        'The line moves depending on the service. With a virtual server (EC2) you patch the operating system yourself. With a managed service like Lambda or S3, AWS handles more and you mostly manage access and data.',
      ],
      keyHighlight: 'AWS will not stop you from misconfiguring your own resources. Defaults help, but the responsibility is yours.',
    },
    {
      number: '03',
      title: 'IAM and least privilege',
      paragraphs: [
        'Identity and Access Management (IAM) decides who can do what. A policy is a JSON document listing which actions are allowed on which resources. Starting narrow and adding permissions when something fails is safer than starting with full access and trying to remove it later.',
      ],
      bullets: [
        'Turn on MFA for the root account, then stop using it for daily work.',
        'Give people their own identities (IAM Identity Center is the recommended way) instead of sharing logins.',
        'Give applications roles with temporary credentials instead of long-lived access keys.',
        'Never commit access keys to Git. Rotate or delete any that leak, immediately.',
      ],
      code: {
        lang: 'json',
        content: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:PutObject"],
      "Resource": "arn:aws:s3:::my-site-bucket/*"
    }
  ]
}`,
      },
    },
    {
      number: '04',
      title: 'A map of the core services',
      paragraphs: [
        'AWS has hundreds of services, but a small set covers most applications. Knowing what each one is for makes architecture diagrams much easier to read.',
      ],
      bullets: [
        'Compute: EC2 for virtual servers, Lambda for functions that run on demand, and ECS or EKS for containers.',
        'Storage: S3 for files and static assets, EBS for disks attached to EC2.',
        'Databases: RDS and Aurora for relational databases, DynamoDB for fast key-value and document data.',
        'Networking: VPC for your private network, Route 53 for DNS, CloudFront for content delivery.',
        'Operations: CloudWatch for logs, metrics and alarms. CloudTrail for a record of who did what.',
      ],
    },
    {
      number: '05',
      title: 'Hosting a static site: S3 + CloudFront',
      paragraphs: [
        'A React or Vite build is just static files, which makes it a good first project. S3 stores the files. CloudFront caches them at edge locations around the world and serves them over HTTPS.',
        'Keep the bucket private and let only CloudFront read from it using Origin Access Control. For a single-page app, configure CloudFront to return index.html for 403 and 404 errors so client-side routes still load on refresh. After each deploy, invalidate the cache so visitors get the new files.',
      ],
      code: {
        lang: 'bash',
        content: `npm run build
aws s3 sync dist/ s3://my-site-bucket --delete
aws cloudfront create-invalidation --distribution-id YOUR_ID --paths "/*"`,
      },
    },
    {
      number: '06',
      title: 'The Well-Architected Framework',
      paragraphs: [
        'AWS publishes the Well-Architected Framework as a checklist for judging any design. It is organized into six pillars, and much of the architect learning path builds on them.',
      ],
      bullets: [
        'Operational excellence: run and improve systems with automation and monitoring.',
        'Security: protect data and systems with least privilege, encryption and traceability.',
        'Reliability: recover from failures and scale to meet demand.',
        'Performance efficiency: use the right resources and keep using them well as needs change.',
        'Cost optimization: avoid paying for what you do not use.',
        'Sustainability: reduce the environmental impact of your workloads.',
      ],
    },
    {
      number: '07',
      title: 'Set a budget before anything else',
      paragraphs: [
        'The scariest beginner mistake is a surprise bill. AWS Budgets can email you when actual or forecasted spending passes a threshold you choose. Set one up on day one, even if you plan to stay inside the free tier.',
        'When you finish experimenting, delete what you created. Idle resources such as running servers, NAT gateways and unattached IP addresses keep costing money.',
      ],
    },
  ],
  keyTakeaway:
    'Regions for resilience, shared responsibility for security, least privilege for access, the Well-Architected pillars for judging designs, and a budget alert for peace of mind. Everything else in AWS builds on these.',
}

export const hackathonBlogPosts: HackathonBlogPost[] = [
  shaderPost,
  wasmSqlitePost,
  tactilePost,
  aiKeyPost,
  awsNotesPost,
  singleHackathonBlog,
]
