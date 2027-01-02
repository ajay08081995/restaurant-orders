// The 3D coffee cup on the home page. Everything is drawn from code: no model files to download.
import {
  ACESFilmicToneMapping, CanvasTexture, CatmullRomCurve3, CircleGeometry, Color, DirectionalLight, DoubleSide, Group,
  InstancedMesh, LatheGeometry, MathUtils, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, Object3D, PerspectiveCamera,
  PlaneGeometry, PMREMGenerator, Scene, ShaderMaterial, SphereGeometry, SplineCurve, SRGBColorSpace, TubeGeometry,
  Vector2, Vector3, WebGLRenderer, type BufferGeometry, type Material,
} from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

const BEANS = 16
const { damp, clamp } = MathUtils

const lathe = (points: number[][], smooth = 60) =>
  new LatheGeometry(new SplineCurve(points.map(([x, y]) => new Vector2(x, y))).getPoints(smooth), 96)

function picture(size: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  draw(canvas.getContext('2d')!)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

/** Crema with a poured heart: nested hearts, alternating milk and coffee. */
const latteArt = () =>
  picture(1024, (c) => {
    const crema = c.createRadialGradient(512, 512, 80, 512, 512, 512)
    crema.addColorStop(0, '#c07a3c')
    crema.addColorStop(0.7, '#a35f2b')
    crema.addColorStop(1, '#5b2f16')
    c.fillStyle = crema
    c.fillRect(0, 0, 1024, 1024)
    c.filter = 'blur(3px)'
    const heart = (y: number, s: number, fill: string) => {
      c.save()
      c.translate(512, y)
      c.scale(s, s)
      c.beginPath()
      c.moveTo(0, 330)
      c.bezierCurveTo(-120, 200, -360, 90, -350, -90)
      c.bezierCurveTo(-340, -250, -110, -290, 0, -130)
      c.bezierCurveTo(110, -290, 340, -250, 350, -90)
      c.bezierCurveTo(360, 90, 120, 200, 0, 330)
      c.fillStyle = fill
      c.fill()
      c.restore()
    }
    const milk = '#f8ead6'
    const coffee = '#b06c35'
    ;[[500, 1, milk], [490, 0.84, coffee], [486, 0.76, milk], [476, 0.58, coffee], [472, 0.5, milk], [464, 0.32, coffee], [460, 0.25, milk]]
      .forEach(([y, s, fill]) => heart(y as number, s as number, fill as string))
  })

const softShadow = () =>
  picture(256, (c) => {
    const g = c.createRadialGradient(128, 128, 20, 128, 128, 128)
    g.addColorStop(0, 'rgb(20 10 5 / 0.62)')
    g.addColorStop(0.5, 'rgb(20 10 5 / 0.28)')
    g.addColorStop(1, 'rgb(20 10 5 / 0)')
    c.fillStyle = g
    c.fillRect(0, 0, 256, 256)
  })

/** An oval, flat on one side, with the curved crease of a coffee bean. */
function beanShape(): BufferGeometry {
  const shape = new SphereGeometry(1, 56, 36)
  const p = shape.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const y = p.getY(i)
    let z = p.getZ(i)
    if (z > 0) {
      const crease = Math.exp(-(((x - 0.09 * Math.sin(y * 3)) / 0.11) ** 2))
      z = z * 0.62 - crease * 0.3 * (1 - y * y)
    }
    p.setXYZ(i, x * 0.72, y, z * 0.62)
  }
  shape.computeVertexNormals()
  return shape
}

const steamMaterial = () =>
  new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    uniforms: { time: { value: 0 } },
    vertexShader: 'varying vec2 at; void main() { at = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      varying vec2 at; uniform float time;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
      }
      float cloud(vec2 p) { return noise(p) * 0.55 + noise(p * 2.1) * 0.3 + noise(p * 4.3) * 0.15; }
      void main() {
        float bend = (cloud(vec2(at.y * 2.0 - time * 0.35, time * 0.08)) - 0.5) * 0.7 * at.y;
        float x = at.x + bend;
        float wisps = smoothstep(0.36, 0.74, cloud(vec2(x * 5.0, at.y * 2.4 - time * 0.5)));
        float edge = smoothstep(0.08, 0.42, x) * smoothstep(0.92, 0.58, x);
        float rise = smoothstep(0.0, 0.16, at.y) * smoothstep(1.0, 0.35, at.y);
        gl_FragColor = vec4(1.0, 0.97, 0.93, wisps * edge * rise * 0.9);
      }`,
  })

/**
 * Draws on `canvas` until the returned function is called. Throws if the device has no WebGL.
 * `still` draws the finished scene without movement, for people who prefer that.
 */
export function startCupScene(canvas: HTMLCanvasElement, still: boolean, onLost: () => void) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  const scene = new Scene()
  const camera = new PerspectiveCamera(30, 1, 0.1, 60)
  const pmrem = new PMREMGenerator(renderer)
  const room = pmrem.fromScene(new RoomEnvironment(), 0.04)
  scene.environment = room.texture
  scene.environmentIntensity = 0.55

  const key = new DirectionalLight('#ffe2bd', 2.6)
  key.position.set(-4, 7, 5)
  const rim = new DirectionalLight('#ff9d4d', 2.2)
  rim.position.set(5, 2.5, -5)
  scene.add(key, rim)

  const glaze = new MeshPhysicalMaterial({ color: '#f4e8d8', roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.18, side: DoubleSide })
  const coffeeTop = new MeshPhysicalMaterial({ map: latteArt(), roughness: 0.38, clearcoat: 0.35, clearcoatRoughness: 0.3 })
  const roast = new MeshPhysicalMaterial({ color: new Color('#4d2410'), roughness: 0.42, clearcoat: 0.45, clearcoatRoughness: 0.35 })

  // ---------- Cup and saucer ----------
  const cup = new Group()
  const body = new Mesh(lathe([
    [0, 0.02], [0.5, 0.02], [0.68, 0.02], [0.7, 0.1], [0.84, 0.24], [1.12, 0.6], [1.29, 1.05], [1.36, 1.46], [1.34, 1.52],
    [1.28, 1.48], [1.2, 1.04], [1.02, 0.64], [0.7, 0.34], [0, 0.26],
  ], 120), glaze)
  const handle = new Mesh(new TubeGeometry(new CatmullRomCurve3(
    [[1.22, 1.2], [1.6, 1.32], [1.95, 1.16], [1.95, 0.8], [1.6, 0.52], [1.04, 0.5]].map(([x, y]) => new Vector3(x, y, 0)),
  ), 60, 0.105, 20), glaze)
  const saucer = new Mesh(lathe([
    [0, -0.06], [0.8, -0.06], [0.95, 0], [1.6, 0.12], [2.1, 0.3], [2.13, 0.34], [2.08, 0.36], [1.55, 0.2], [0.95, 0.06], [0.8, 0.02], [0, 0.02],
  ], 100), glaze)
  const drink = new Mesh(new CircleGeometry(1.235, 72), coffeeTop)
  drink.rotation.x = -Math.PI / 2
  drink.position.y = 1.3
  const shadow = new Mesh(new PlaneGeometry(6.4, 6.4), new MeshBasicMaterial({ map: softShadow(), transparent: true, depthWrite: false }))
  shadow.rotation.x = -Math.PI / 2
  cup.add(body, handle, saucer, drink)

  const steam = new Mesh(new PlaneGeometry(2, 3), steamMaterial())
  const time = (steam.material as ShaderMaterial).uniforms.time
  const stage = new Group()
  stage.position.y = -0.95
  stage.add(cup, shadow, steam)
  scene.add(stage)

  // ---------- Floating beans ----------
  const beans = new InstancedMesh(beanShape(), roast, BEANS)
  beans.frustumCulled = false
  scene.add(beans)
  const spots = Array.from({ length: BEANS }, (_, i) => {
    const turn = i * 2.39996 // Golden angle: spreads them without lining any up.
    const reach = 2.3 + ((i * 7) % 5) * 0.32
    return { turn, reach, y: -1.5 + ((i * 5) % BEANS) * 0.235, size: 0.15 + ((i * 3) % 4) * 0.035, speed: 0.5 + ((i * 11) % 7) * 0.09 }
  })
  const one = new Object3D()

  // ---------- Input ----------
  const aim = { x: 0, y: 0 }
  const look = { x: 0, y: 0 }
  let spin = 0
  let spinSpeed = 0
  let drag: number | null = null
  const move = (e: PointerEvent) => {
    if (e.pointerType === 'mouse') {
      aim.x = (e.clientX / innerWidth) * 2 - 1
      aim.y = (e.clientY / innerHeight) * 2 - 1
    }
    if (drag === null) return
    spinSpeed = (e.clientX - drag) * 0.6
    spin += (e.clientX - drag) * 0.011
    drag = e.clientX
    if (still) draw(0)
  }
  const down = (e: PointerEvent) => {
    drag = e.clientX
    canvas.classList.add('held')
  }
  const up = () => {
    drag = null
    canvas.classList.remove('held')
  }
  canvas.addEventListener('pointerdown', down)
  addEventListener('pointermove', move, { passive: true })
  addEventListener('pointerup', up)
  addEventListener('pointercancel', up)

  // ---------- Drawing ----------
  let clock = 0
  let arrive = still ? 1 : 0
  let scrolled = 0

  function draw(dt: number) {
    clock += dt
    time.value = clock + 4
    arrive = Math.min(1, arrive + dt / 1.5)
    const landed = 1 - (1 - arrive) ** 4
    look.x = damp(look.x, aim.x, 4, dt)
    look.y = damp(look.y, aim.y, 4, dt)
    scrolled = damp(scrolled, still ? 0 : clamp(scrollY / Math.max(1, innerHeight * 0.8), 0, 1), 6, dt)
    if (drag === null) {
      spin += spinSpeed * dt
      spinSpeed = damp(spinSpeed, 0, 2.4, dt)
    }

    const lift = still ? 0 : Math.sin(clock * 1.1) * 0.07
    cup.position.y = lift + (1 - landed) * 3.2
    cup.rotation.set(
      0.1 + scrolled * 0.75 + look.y * 0.1,
      -0.55 + spin + look.x * 0.35 + (1 - landed) * -4 + scrolled * 1.2,
      still ? 0 : Math.sin(clock * 0.8) * 0.025,
      'XYZ',
    )
    shadow.position.y = -0.42
    shadow.scale.setScalar((1 - lift * 1.4) * landed)
    steam.position.set(0, 2.72 + lift, 0)
    steam.scale.setScalar(Math.max(0.001, landed * (1 - scrolled)))

    spots.forEach((s, i) => {
      const t = still ? 0 : clock
      const turn = s.turn + t * 0.07 * s.speed + scrolled * 0.9 + look.x * 0.1
      const out = s.reach * landed * (1 + scrolled * 0.35)
      one.position.set(Math.cos(turn) * out, s.y * landed + Math.sin(t * s.speed + i) * 0.14 + scrolled * (i % 3) * 0.5, Math.sin(turn) * out * 0.75 - 0.3)
      one.rotation.set(i + t * s.speed * 0.5, i * 1.7 + t * s.speed * 0.4, i * 0.8)
      one.scale.setScalar(s.size * landed)
      one.updateMatrix()
      beans.setMatrixAt(i, one.matrix)
    })
    beans.instanceMatrix.needsUpdate = true
    renderer.render(scene, camera)
  }

  let sharpness = 1.75
  const resize = () => {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    renderer.setPixelRatio(Math.min(devicePixelRatio, sharpness))
    renderer.setSize(w, h, false)
    // Wide: the canvas also lies behind the words, so the cup is moved to the right of them.
    const wide = w >= 900
    camera.aspect = w / h
    const far = Math.max(10.6, (wide ? 9 : 9.8) / Math.min(1, camera.aspect * (wide ? 0.62 : 1)))
    camera.position.set(0, far * 0.36, far * 0.93)
    camera.lookAt(0, 0.1, 0)
    if (wide) camera.setViewOffset(w, h, -w * 0.225, 0, w, h)
    else camera.clearViewOffset()
    camera.updateProjectionMatrix()
    draw(0)
  }
  const sized = new ResizeObserver(resize)
  sized.observe(canvas)

  // Draws only while it can be seen, to save battery.
  let frame = 0
  let last = 0
  let seen = false
  let slow = 0
  const tick = (now: number) => {
    frame = requestAnimationFrame(tick)
    draw(Math.min(0.05, (now - last) / 1000))
    // A slow device gets a softer picture instead of a jerky one.
    slow = now - last > 24 ? slow + 1 : Math.max(0, slow - 1)
    if (slow > 45 && sharpness > 1) {
      sharpness = Math.max(1, Math.min(devicePixelRatio, sharpness) - 0.35)
      slow = 0
      resize()
    }
    last = now
  }
  const play = () => {
    cancelAnimationFrame(frame)
    if (still || !seen || document.hidden) return
    last = performance.now()
    frame = requestAnimationFrame(tick)
  }
  const visible = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting
    play()
  })
  visible.observe(canvas)
  document.addEventListener('visibilitychange', play)
  canvas.addEventListener('webglcontextlost', onLost)

  return () => {
    cancelAnimationFrame(frame)
    sized.disconnect()
    visible.disconnect()
    document.removeEventListener('visibilitychange', play)
    canvas.removeEventListener('webglcontextlost', onLost)
    canvas.removeEventListener('pointerdown', down)
    removeEventListener('pointermove', move)
    removeEventListener('pointerup', up)
    removeEventListener('pointercancel', up)
    scene.traverse((o) => {
      if (!(o instanceof Mesh)) return
      o.geometry.dispose()
      const material = o.material as Material & { map?: CanvasTexture | null }
      material.map?.dispose()
      material.dispose()
    })
    room.dispose()
    pmrem.dispose()
    renderer.dispose()
  }
}
