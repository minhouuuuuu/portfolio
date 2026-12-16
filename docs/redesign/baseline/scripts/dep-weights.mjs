// Min+gzip weight of each dependency, bundled from the project's node_modules
// exactly as the app imports it (react/next external).
import * as esbuild from 'esbuild'
import zlib from 'node:zlib'

const PROJECT = process.env.PROJECT_DIR || process.cwd()
const ENTRIES = {
  'three (WebGL, whole namespace)': "import * as T from 'three'; console.log(T)",
  'three WebGL minimal (renderer+ShaderMaterial+plane)': "import { WebGLRenderer, ShaderMaterial, PlaneGeometry, Mesh, Scene, OrthographicCamera } from 'three'; console.log(WebGLRenderer, ShaderMaterial, PlaneGeometry, Mesh, Scene, OrthographicCamera)",
  'three/webgpu + three/tsl (whole namespaces)': "import * as T from 'three/webgpu'; import * as S from 'three/tsl'; console.log(T, S)",
  'three/webgpu minimal (renderer+node material+plane+TSL)': "import { WebGPURenderer, MeshStandardNodeMaterial, PlaneGeometry, Mesh, Scene, OrthographicCamera } from 'three/webgpu'; import { uniform, texture, uv, vec3, normalize } from 'three/tsl'; console.log(WebGPURenderer, MeshStandardNodeMaterial, PlaneGeometry, Mesh, Scene, OrthographicCamera, uniform, texture, uv, vec3, normalize)",
  '@react-three/fiber + drei (Adaptive*) + three': "import { Canvas, useFrame } from '@react-three/fiber'; import { AdaptiveDpr, AdaptiveEvents } from '@react-three/drei'; console.log(Canvas, useFrame, AdaptiveDpr, AdaptiveEvents)",
  'gsap + ScrollTrigger': "import gsap from 'gsap'; import { ScrollTrigger } from 'gsap/ScrollTrigger'; console.log(gsap, ScrollTrigger)",
  'gsap + ScrollTrigger + SplitText + Flip + CustomEase': "import gsap from 'gsap'; import { ScrollTrigger } from 'gsap/ScrollTrigger'; import { SplitText } from 'gsap/SplitText'; import { Flip } from 'gsap/Flip'; import { CustomEase } from 'gsap/CustomEase'; console.log(gsap, ScrollTrigger, SplitText, Flip, CustomEase)",
  lenis: "import Lenis from 'lenis'; console.log(Lenis)",
  'framer-motion (motion, useSpring, useMotionValue, AnimatePresence)': "import { motion, useSpring, useMotionValue, AnimatePresence } from 'framer-motion'; console.log(motion, useSpring, useMotionValue, AnimatePresence)",
  'framer-motion (useSpring + useMotionValue only)': "import { useSpring, useMotionValue } from 'framer-motion'; console.log(useSpring, useMotionValue)",
  'detect-gpu': "import { getGPUTier } from 'detect-gpu'; console.log(getGPUTier)",
  'matter-js': "import Matter from 'matter-js'; console.log(Matter)",
  'simplex-noise': "import { createNoise3D } from 'simplex-noise'; console.log(createNoise3D)",
  'next-themes': "import { ThemeProvider, useTheme } from 'next-themes'; console.log(ThemeProvider, useTheme)",
  '@vercel/analytics': "import { Analytics } from '@vercel/analytics/next'; import { track } from '@vercel/analytics'; console.log(Analytics, track)",
  'clsx + tailwind-merge': "import { clsx } from 'clsx'; import { twMerge } from 'tailwind-merge'; console.log(clsx, twMerge)",
}

for (const [name, contents] of Object.entries(ENTRIES)) {
  try {
    const r = await esbuild.build({
      stdin: { contents, resolveDir: PROJECT, loader: 'js' },
      bundle: true, minify: true, format: 'esm', platform: 'browser', write: false,
      external: ['react', 'react-dom', 'react/jsx-runtime', 'next', 'next/*', 'react-dom/*'],
      define: { 'process.env.NODE_ENV': '"production"' },
      logLevel: 'silent',
    })
    const buf = r.outputFiles[0].contents
    const gz = zlib.gzipSync(buf, { level: 9 }).length
    console.log(`${name.padEnd(62)} min ${(buf.length / 1024).toFixed(1).padStart(7)} KB   gzip ${(gz / 1024).toFixed(1).padStart(6)} KB`)
  } catch (e) {
    console.log(name, 'ERROR', e.message.split('\n')[0])
  }
}
