import type { Mount } from '../types'

// Flow Globe: the old /performancetest page, brought back (D-057). 3,072
// trails of 80 points steered by curl noise inside a sphere, simulated in
// compute shaders (three.js TSL), with bloom on a night background. It keeps
// its own colours: a piece in its frame, not printed on the paper.
//
// The original shifted each trail in a loop, writing to other threads' slots.
// The WebGL2 backend runs compute as transform feedback, where a thread can
// only write its own slot, so a step now writes a second buffer (point n
// takes the old point n - 1, point 0 takes the particle) and copies it back.
// Same picture on WebGPU, and it also runs on WebGL2.

/** The night of the original page. */
const NIGHT = 0x0a0318

export const mount: Mount = async (container, { tier }) => {
  let destroyed = false
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const THREE = (await import('three/webgpu')) as any
  const { OrbitControls } = await import('three/examples/jsm/controls/OrbitControls.js')
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const tsl = (await import('three/tsl')) as any
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { bloom } = (await import('three/addons/tsl/display/BloomNode.js' as string)) as any
  const {
    Fn, instanceIndex, uniform, float, int, vec3, vec4, sin, cos, floor, fract,
    mix, step, smoothstep, dot, normalize, storage, Loop, select, varying, vertexIndex,
    pass, mrt, output, emissive,
  } = tsl

  // ── Config ─────────────────────────────────────────────────────────
  // The original's 3,072 trails of 80 points; a third of the trails, shorter,
  // on the low tier.
  const LINE_COUNT = tier === 'low' ? 1024 : 3072
  const TRAIL_LENGTH = tier === 'low' ? 56 : 80
  const TOTAL_POINTS = LINE_COUNT * TRAIL_LENGTH
  const BOUNDS = 7.5
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches

  // ── Scene ──────────────────────────────────────────────────────────
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(NIGHT)

  const w = container.clientWidth
  const h = container.clientHeight

  const camera = new THREE.PerspectiveCamera(55, w / h, 0.1, 250)
  camera.position.set(0, 8, 22)

  const renderer = new THREE.WebGPURenderer({ antialias: true })
  renderer.setSize(w, h)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, tier === 'high' ? 2 : 1.5))
  container.appendChild(renderer.domElement)
  await renderer.init()
  // Which backend drew it, and how many trails, for the tests and D-057.
  const webgpu = Boolean(renderer.backend?.isWebGPUBackend)
  container.dataset.backend = webgpu ? 'webgpu' : 'webgl2'
  container.dataset.lines = String(LINE_COUNT)

  const controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true
  controls.dampingFactor = 0.06
  // The wheel scrolls the page; it never zooms the scene.
  controls.enableZoom = false
  // A slow turn on its own, stopped under reduced motion. Dragging orbits.
  controls.autoRotate = !reduced
  controls.autoRotateSpeed = 0.35

  // ── GPU Buffers ────────────────────────────────────────────────────
  // A thread writes only its own slot. Where another slot is read, the node
  // is a PBO: a texture copied from the buffer on WebGL2, plain storage on
  // WebGPU. `trail` holds the points drawn; `next` is the step being made.
  const buffer = (count: number, size: number) => new THREE.StorageInstancedBufferAttribute(new Float32Array(count * size), size)
  const posBuf = buffer(LINE_COUNT, 3)
  const lifeBuf = buffer(LINE_COUNT, 4)
  const trailBuf = buffer(TOTAL_POINTS, 4)
  const nextBuf = buffer(TOTAL_POINTS, 4)

  const particlePos = storage(posBuf, 'vec3', LINE_COUNT)
  const particlePosRead = storage(posBuf, 'vec3', LINE_COUNT).setPBO(true).toReadOnly()
  const particleLife = storage(lifeBuf, 'vec4', LINE_COUNT)
  const trail = storage(trailBuf, 'vec4', TOTAL_POINTS)
  const trailRead = storage(trailBuf, 'vec4', TOTAL_POINTS).setPBO(true).toReadOnly()
  const next = storage(nextBuf, 'vec4', TOTAL_POINTS)
  const nextRead = storage(nextBuf, 'vec4', TOTAL_POINTS).toReadOnly()

  // ── Uniforms ───────────────────────────────────────────────────────
  const uBounds = uniform(float(BOUNDS))
  const uTrailLength = uniform(float(TRAIL_LENGTH))
  const uNoiseScale = uniform(float(0.12))
  const uTimeSpeed = uniform(float(0.35))
  const uParticleSpeed = uniform(float(3.5))
  const uBrightness = uniform(float(1.4))
  const uCurlOctaves = uniform(float(3.0))
  const uSpawnRadius = uniform(float(0.7))
  const uTipIntensity = uniform(float(0.85))
  const uTime = uniform(float(0.0))
  const uDeltaTime = uniform(float(1.0 / 60.0))

  // ── Colour palettes (the original's) ───────────────────────────────
  const uPalALo = uniform(vec3(0.08, 0.02, 0.25))
  const uPalAHi = uniform(vec3(0.5, 0.12, 0.35))
  const uPalBLo = uniform(vec3(0.05, 0.15, 0.22))
  const uPalBHi = uniform(vec3(0.28, 0.3, 0.55))
  const uPalCLo = uniform(vec3(0.06, 0.18, 0.28))
  const uPalCHi = uniform(vec3(0.55, 0.2, 0.12))
  const NUM_SCHEMES = 6

  // ── TSL: noise helpers ─────────────────────────────────────────────
  const hash3 = Fn(([p_immutable]: [unknown]) => {
    const p = vec3(p_immutable).toVar()
    const px = fract(sin(dot(p, vec3(131.3, 307.9, 78.5))).mul(41237.6721))
    const py = fract(sin(dot(p, vec3(263.7, 179.1, 251.3))).mul(24891.3287))
    const pz = fract(sin(dot(p, vec3(109.3, 277.5, 131.2))).mul(33194.5617))
    return vec3(px, py, pz).mul(2.0).sub(1.0)
  })

  const quintic = Fn(([t_immutable]: [unknown]) => {
    const t = vec3(t_immutable).toVar()
    return t.mul(t).mul(t).mul(t.mul(t.mul(6.0).sub(15.0)).add(10.0))
  })

  const smoothNoise3 = Fn(([p_immutable]: [unknown]) => {
    const p = vec3(p_immutable).toVar()
    const i = floor(p).toVar()
    const f = fract(p).toVar()
    const u = quintic(f)
    const c000 = hash3(i)
    const c100 = hash3(i.add(vec3(1, 0, 0)))
    const c010 = hash3(i.add(vec3(0, 1, 0)))
    const c110 = hash3(i.add(vec3(1, 1, 0)))
    const c001 = hash3(i.add(vec3(0, 0, 1)))
    const c101 = hash3(i.add(vec3(1, 0, 1)))
    const c011 = hash3(i.add(vec3(0, 1, 1)))
    const c111 = hash3(i.add(vec3(1, 1, 1)))
    const x0 = mix(c000, c100, u.x)
    const x1 = mix(c010, c110, u.x)
    const x2 = mix(c001, c101, u.x)
    const x3 = mix(c011, c111, u.x)
    const y0 = mix(x0, x1, u.y)
    const y1 = mix(x2, x3, u.y)
    return mix(y0, y1, u.z)
  })

  const curlNoise = Fn(([p_immutable]: [unknown]) => {
    const p = vec3(p_immutable).toVar()
    const e = float(0.06)
    const dxp = smoothNoise3(p.add(vec3(e, 0, 0)))
    const dxn = smoothNoise3(p.sub(vec3(e, 0, 0)))
    const dyp = smoothNoise3(p.add(vec3(0, e, 0)))
    const dyn = smoothNoise3(p.sub(vec3(0, e, 0)))
    const dzp = smoothNoise3(p.add(vec3(0, 0, e)))
    const dzn = smoothNoise3(p.sub(vec3(0, 0, e)))
    const inv = float(1.0).div(e.mul(2.0))
    const x = dyp.z.sub(dyn.z).sub(dzp.y.sub(dzn.y)).mul(inv)
    const y = dzp.x.sub(dzn.x).sub(dxp.z.sub(dxn.z)).mul(inv)
    const z = dxp.y.sub(dxn.y).sub(dyp.x.sub(dyn.x)).mul(inv)
    const curl = vec3(x, y, z).toVar()
    const len = curl.length().max(0.0001)
    return curl.div(len)
  })

  // ── Compute: init ──────────────────────────────────────────────────
  const initCompute = Fn(() => {
    const i = instanceIndex
    const fi = float(i)
    const s1 = fract(sin(fi.mul(131.3)).mul(41237.6721))
    const s2 = fract(sin(fi.mul(263.7)).mul(24891.3287))
    const s3 = fract(sin(fi.mul(423.8)).mul(33194.5617))
    const theta = s1.mul(6.283185)
    const phi = s2.mul(2.0).sub(1.0).acos()
    const r = s3.pow(float(1.0 / 3.0)).mul(uBounds.mul(uSpawnRadius))
    const sinPhi = sin(phi)
    const pos = vec3(r.mul(sinPhi).mul(cos(theta)), r.mul(sinPhi).mul(sin(theta)), r.mul(cos(phi)))
    particlePos.element(i).assign(pos)
    const phase = fract(sin(fi.mul(637.3)).mul(8214.5678)).mul(6.283)
    const speed = mix(float(0.4), float(1.8), fract(sin(fi.mul(351.9)).mul(17621.4523)))
    particleLife.element(i).assign(vec4(phase, speed, float(0.0), float(0.0)))
  })().compute(LINE_COUNT)

  // The trails start empty (w = 0, unlit) and fill up during the pre-warm.

  // ── Compute: one step ──────────────────────────────────────────────
  const updateParticles = Fn(() => {
    const i = instanceIndex
    const pos = particlePos.element(i).toVar()
    const lifeData = particleLife.element(i).toVar()
    const phase = lifeData.x
    const speed = lifeData.y
    const timeOffset = uTime.mul(uTimeSpeed).add(phase)
    const samplePos = pos.mul(uNoiseScale).add(vec3(timeOffset, float(0.0), timeOffset.mul(0.65)))
    const totalCurl = vec3(0.0, 0.0, 0.0).toVar()
    const amplitude = float(1.0).toVar()
    const freq = float(1.0).toVar()
    const ampSum = float(0.0).toVar()
    const octaves = int(uCurlOctaves)
    Loop({ start: int(0), end: octaves, type: 'int' }, () => {
      totalCurl.addAssign(curlNoise(samplePos.mul(freq)).mul(amplitude))
      ampSum.addAssign(amplitude)
      freq.mulAssign(2.3)
      amplitude.mulAssign(0.4)
    })
    totalCurl.divAssign(ampSum)
    const vel = totalCurl.mul(uParticleSpeed).mul(speed).mul(uDeltaTime)
    const newPos = pos.add(vel).toVar()
    const s3Rand = fract(sin(float(i).mul(423.8).add(uTime.mul(0.1))).mul(33194.5617))
    const dist = newPos.length()
    // Out of the sphere: back inside, somewhere along the same ray.
    const escaped = step(uBounds.mul(1.15), dist)
    const respawnR = s3Rand.pow(float(1.0 / 3.0)).mul(uBounds.mul(uSpawnRadius))
    const respawnPos = normalize(newPos).mul(respawnR)
    newPos.assign(mix(newPos, respawnPos, escaped))
    // Near the edge, a push toward the centre keeps the globe round.
    const pushStrength = smoothstep(uBounds.mul(0.55), uBounds, dist).mul(uDeltaTime).mul(12.0)
    newPos.addAssign(newPos.normalize().negate().mul(pushStrength))
    particlePos.element(i).assign(newPos)
  })().compute(LINE_COUNT)

  // Trail point n takes the old point n - 1; point 0 takes the particle.
  const advance = Fn(() => {
    const idx = instanceIndex
    const lineIdx = int(floor(float(idx).div(uTrailLength)))
    const isTail = int(idx).sub(lineIdx.mul(int(uTrailLength))).greaterThan(int(0))
    const head = vec4(particlePosRead.element(lineIdx), float(1.0))
    const prev = trailRead.element(select(isTail, int(idx).sub(1), int(idx)))
    next.element(idx).assign(select(isTail, prev, head))
  })().compute(TOTAL_POINTS)

  // The step becomes the trail that is drawn.
  const commit = Fn(() => {
    trail.element(instanceIndex).assign(nextRead.element(instanceIndex))
  })().compute(TOTAL_POINTS)

  const step1 = () => {
    renderer.compute(updateParticles)
    renderer.compute(advance)
    renderer.compute(commit)
  }

  // ── Geometry ───────────────────────────────────────────────────────
  // The vertex shader reads its point from the trail; the geometry only
  // carries the pairs of points that make each trail's segments.
  const indices = new Uint32Array(LINE_COUNT * (TRAIL_LENGTH - 1) * 2)
  let k = 0
  for (let l = 0; l < LINE_COUNT; l++) {
    const base = l * TRAIL_LENGTH
    for (let p = 0; p < TRAIL_LENGTH - 1; p++) {
      indices[k++] = base + p
      indices[k++] = base + p + 1
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(TOTAL_POINTS * 3), 3))
  geometry.setIndex(new THREE.BufferAttribute(indices, 1))

  // ── Init & pre-warm ────────────────────────────────────────────────
  await renderer.computeAsync(initCompute)

  // 400 steps before the first frame, so the globe opens already drawn.
  const PREWARM_STEPS = 400
  const PREWARM_DT = 1.0 / 60.0
  uDeltaTime.value = PREWARM_DT
  for (let i = 0; i < PREWARM_STEPS; i++) {
    uTime.value = i * PREWARM_DT
    renderer.compute(updateParticles)
    renderer.compute(advance)
    // Wait for the GPU now and then, so the page stays responsive.
    if (i % 50 === 49) await renderer.computeAsync(commit)
    else renderer.compute(commit)
  }

  // ── Material ───────────────────────────────────────────────────────
  const lineMaterial = new THREE.LineBasicNodeMaterial({ transparent: true, depthWrite: false })
  lineMaterial.linewidthNode = uniform(float(2.5))

  // Each vertex reads its point. The trail fades toward its tail.
  const point = trailRead.element(vertexIndex)
  const vertexLine = floor(float(vertexIndex).div(uTrailLength))
  const vertexLocal = float(vertexIndex).sub(vertexLine.mul(uTrailLength))
  const vAlpha = varying(point.w.mul(float(1.0).sub(vertexLocal.div(uTrailLength.sub(1.0)))))
  const vLine = varying(vertexLine)
  lineMaterial.positionNode = point.xyz

  // Six colour schemes over three blended palettes, brighter toward the head.
  const trailColor = Fn(() => {
    const a = vAlpha
    const lineIdx = vLine
    const t = a.pow(0.55)
    const colA = mix(uPalALo, uPalAHi, t)
    const colB = mix(uPalBLo, uPalBHi, t)
    const colC = mix(uPalCLo, uPalCHi, t)
    const baseCol = colA.mul(0.35).add(colB.mul(0.4)).add(colC.mul(0.25))
    const schemeHash = fract(sin(lineIdx.mul(131.3)).mul(41237.6721))
    const schemeId = floor(schemeHash.mul(float(NUM_SCHEMES)))
    const hueShift = fract(sin(lineIdx.mul(307.9)).mul(24891.3287)).mul(0.35).sub(0.175)
    const r = baseCol.x.toVar()
    const g = baseCol.y.toVar()
    const b = baseCol.z.toVar()
    const isWarm = step(0.5, schemeId).mul(step(schemeId, float(1.5)))
    r.addAssign(isWarm.mul(0.14)); g.addAssign(isWarm.mul(0.05)); b.mulAssign(mix(float(1.0), float(0.45), isWarm))
    const isCool = step(1.5, schemeId).mul(step(schemeId, float(2.5)))
    r.mulAssign(mix(float(1.0), float(0.5), isCool)); g.addAssign(isCool.mul(0.06)); b.addAssign(isCool.mul(0.18))
    const isAmber = step(2.5, schemeId).mul(step(schemeId, float(3.5)))
    r.addAssign(isAmber.mul(0.18)); g.addAssign(isAmber.mul(0.12)); b.mulAssign(mix(float(1.0), float(0.3), isAmber))
    const isMint = step(3.5, schemeId).mul(step(schemeId, float(4.5)))
    r.mulAssign(mix(float(1.0), float(0.35), isMint)); g.addAssign(isMint.mul(0.14)); b.addAssign(isMint.mul(0.1))
    const isRose = step(4.5, schemeId).mul(step(schemeId, float(5.5)))
    r.addAssign(isRose.mul(0.1)); g.mulAssign(mix(float(1.0), float(0.6), isRose)); b.addAssign(isRose.mul(0.12))
    r.addAssign(hueShift.mul(0.12)); g.addAssign(hueShift.mul(0.06))
    const variedCol = vec3(r, g, b).max(vec3(0.0))
    const tipBoost = a.pow(0.35).mul(uTipIntensity).add(0.15)
    return variedCol.mul(a).mul(uBrightness).mul(tipBoost)
  })

  lineMaterial.colorNode = trailColor()
  lineMaterial.emissiveNode = trailColor().mul(0.85)
  lineMaterial.opacityNode = vAlpha

  const linesMesh = new THREE.LineSegments(geometry, lineMaterial)
  linesMesh.frustumCulled = false
  scene.add(linesMesh)

  scene.fog = new THREE.FogExp2(NIGHT, 0.015)

  // ── Bloom (the original's) ─────────────────────────────────────────
  const pipeline = new THREE.RenderPipeline(renderer)
  const scenePass = pass(scene, camera)
  let bloomPass
  if (webgpu) {
    scenePass.setMRT(mrt({ output, emissive }))
    bloomPass = bloom(scenePass.getTextureNode('emissive'), 2.5, 0.8, 0.12)
  } else {
    // The WebGL2 backend draws nothing through the emissive MRT here, so the
    // bloom takes the colour pass, weaker to give the same glow (D-057).
    bloomPass = bloom(scenePass.getTextureNode('output'), 0.8, 0.8, 0.12)
  }
  pipeline.outputNode = scenePass.getTextureNode('output').add(bloomPass)

  // ── Animate ────────────────────────────────────────────────────────
  const clock = new THREE.Timer()

  function animate() {
    clock.update()
    // Capped, so a pause doesn't fling the particles.
    const dt = Math.min(clock.getDelta(), 0.1)
    uTime.value += dt
    uDeltaTime.value = dt
    controls.update(dt)

    step1()
    pipeline.render()
  }

  // ── Resize ─────────────────────────────────────────────────────────
  const onResize = () => {
    if (destroyed) return
    const cw = container.clientWidth
    const ch = container.clientHeight
    if (!cw || !ch) return
    camera.aspect = cw / ch
    camera.updateProjectionMatrix()
    renderer.setSize(cw, ch)
  }
  const resizer = new ResizeObserver(onResize)
  resizer.observe(container)

  const destroy = () => {
    destroyed = true
    resizer.disconnect()
    renderer.setAnimationLoop(null)
    controls.dispose()
    bloomPass.dispose()
    scenePass.dispose()
    pipeline.dispose()
    geometry.dispose()
    lineMaterial.dispose()
    renderer.dispose()
    if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement)
    delete container.dataset.backend
    delete container.dataset.lines
  }

  renderer.setAnimationLoop(animate)

  return {
    pause: () => renderer.setAnimationLoop(null),
    resume: () => {
      // Forget the time spent paused.
      clock.update()
      renderer.setAnimationLoop(animate)
    },
    destroy,
  }
}
