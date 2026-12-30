<template>
  <div ref="stageEl" class="logo-stage">
    <div class="logo-wrap">
      <svg class="logo-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" role="img" aria-labelledby="wit-title wit-desc">
        <title id="wit-title">莂源 图形标志</title>
        <desc id="wit-desc">草木绿品牌图形，叶片摆动速度随鼠标移动速度变化。</desc>
        <defs>
          <linearGradient id="wit-leaf" x1="16" y1="14" x2="94" y2="100" gradientUnits="userSpaceOnUse">
            <stop stop-color="#75B96A"/>
            <stop offset="1" stop-color="#27876C"/>
          </linearGradient>
          <linearGradient id="wit-river" x1="32" y1="90" x2="91" y2="40" gradientUnits="userSpaceOnUse">
            <stop stop-color="#9BCB78"/>
            <stop offset="1" stop-color="#27876C"/>
          </linearGradient>
          <radialGradient id="wit-aura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#D4A855" stop-opacity="0.28"/>
            <stop offset="55%" stop-color="#75B96A" stop-opacity="0.12"/>
            <stop offset="100%" stop-color="#75B96A" stop-opacity="0"/>
          </radialGradient>
        </defs>

        <circle class="cursor-aura" cx="60" cy="60" r="28" fill="url(#wit-aura)" opacity="0" pointer-events="none"/>

        <g transform="translate(8 8)">
          <circle class="bg-disc" cx="52" cy="52" r="50" fill="#F3F8EF"/>
          <circle class="bg-ring" cx="52" cy="52" r="48" fill="none" stroke="#75B96A" stroke-width="1.6" opacity="0.5"/>

          <g class="leaf-left-pivot">
            <g class="leaf-left">
              <path d="M52 91C31 77 24 57 30 35c3-11 11-20 23-27 11 15 15 30 11 45-3 13-7 25-12 38Z" fill="url(#wit-leaf)"/>
              <path class="vein" pathLength="100" d="M52 91c2-24-1-48-12-69M42 53l17-11M46 68l18-10" fill="none" stroke="#F5FAEF" stroke-linecap="round" stroke-width="3.5"/>
            </g>
          </g>

          <g class="leaf-right-pivot">
            <g class="leaf-right">
              <path d="M53 91c14-19 28-32 43-40M69 73c-1-11 2-20 10-28 7-7 16-10 27-10 0 11-3 20-10 27-9 9-23 13-43 29Z" fill="url(#wit-leaf)"/>
              <path class="vein vein-right" pathLength="100" d="M53 91c14-16 28-29 45-40" fill="none" stroke="#F5FAEF" stroke-linecap="round" stroke-width="3.5"/>
            </g>
          </g>

          <path class="river-base" pathLength="100" d="M27 94c15-4 32-4 50 0 8 2 15 5 21 9" fill="none" stroke="url(#wit-river)" stroke-linecap="round" stroke-width="5"/>
          <path class="river-flow" d="M27 94c15-4 32-4 50 0 8 2 15 5 21 9" fill="none" stroke="#E8F8CF" stroke-linecap="round" stroke-width="2"/>

          <g class="seed-js">
            <circle class="seed-halo" cx="98" cy="103" r="4.5" fill="none" stroke="#D4A855" stroke-width="1.6"/>
            <circle class="seed-core" cx="98" cy="103" r="3.5" fill="#D4A855"/>
          </g>
        </g>
      </svg>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

const stageEl = ref<HTMLElement>()

onMounted(() => {
  const svg = stageEl.value?.querySelector('.logo-svg') as any
  const stage = stageEl.value
  const leftPivot = stageEl.value?.querySelector('.leaf-left-pivot') as any
  const rightPivot = stageEl.value?.querySelector('.leaf-right-pivot') as any
  const seedJs = stageEl.value?.querySelector('.seed-js') as any
  const aura = stageEl.value?.querySelector('.cursor-aura') as any
  if (!svg || !stage || !leftPivot || !rightPivot || !seedJs || !aura) return

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reducedMotion) return

  const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v))
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t

  const state = {
    targetX: 0, targetY: 0, curX: 0, curY: 0,
    targetWind: 0, wind: 0,
    vxTarget: 0, vxSmooth: 0,
    phaseLeft: 0, phaseRight: 1.4,
    pointerViewX: 60, pointerViewY: 60,
    auraOpacity: 0, targetAuraOpacity: 0,
    lastClientX: null as number | null,
    lastClientY: null as number | null,
    lastMoveTime: 0
  }

  function resetPointer() {
    state.targetX = 0
    state.targetY = 0
    state.targetAuraOpacity = 0
    state.vxTarget = 0
    state.lastClientX = null
    state.lastClientY = null
  }

  function onPointerMove(e: PointerEvent) {
    const rect = svg.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2

    const dx = e.clientX - cx
    const dy = e.clientY - cy
    state.targetX = clamp(dx / (rect.width * 0.72), -1, 1)
    state.targetY = clamp(dy / (rect.height * 0.72), -1, 1)

    state.pointerViewX = ((e.clientX - rect.left) / rect.width) * 120
    state.pointerViewY = ((e.clientY - rect.top) / rect.height) * 120

    const distToRect = Math.hypot(
      Math.max(rect.left - e.clientX, 0, e.clientX - rect.right),
      Math.max(rect.top - e.clientY, 0, e.clientY - rect.bottom)
    )
    state.targetAuraOpacity = clamp(1 - distToRect / 140, 0, 0.85)

    const now = performance.now()
    if (state.lastClientX !== null) {
      const dt = Math.max(now - state.lastMoveTime, 8)
      const moveX = e.clientX - state.lastClientX
      const moveY = (state.lastClientY as number) - e.clientY
      const speed = Math.hypot(moveX, -moveY) / dt

      state.targetWind = clamp(speed * 1.15, 0, 3.2)
      state.vxTarget = clamp(moveX / dt, -4, 4)
    }
    state.lastClientX = e.clientX
    state.lastClientY = e.clientY
    state.lastMoveTime = now
  }

  window.addEventListener('pointermove', onPointerMove, { passive: true })
  document.documentElement.addEventListener('mouseleave', resetPointer)
  window.addEventListener('blur', resetPointer)
  window.addEventListener('pointerup', (e) => {
    if (e.pointerType !== 'mouse') resetPointer()
  })

  let lastFrame = performance.now()
  let rafId = 0

  function animate(now: number) {
    const dtSec = Math.min((now - lastFrame) / 1000, 0.05)
    lastFrame = now

    if (now - state.lastMoveTime > 120) {
      state.targetWind = lerp(state.targetWind, 0, 1 - Math.exp(-dtSec * 6))
      state.vxTarget = lerp(state.vxTarget, 0, 1 - Math.exp(-dtSec * 8))
    }

    const posLerp = 1 - Math.exp(-dtSec * 7)
    const windLerp = 1 - Math.exp(-dtSec * 5.5)

    state.curX = lerp(state.curX, state.targetX, posLerp)
    state.curY = lerp(state.curY, state.targetY, posLerp)
    state.wind = lerp(state.wind, state.targetWind, windLerp)
    state.vxSmooth = lerp(state.vxSmooth, state.vxTarget, windLerp)
    state.auraOpacity = lerp(state.auraOpacity, state.targetAuraOpacity, 1 - Math.exp(-dtSec * 8))

    const baseOmega = 1.35
    const windOmega = state.wind * 5.2
    const omegaLeft = baseOmega + windOmega
    const omegaRight = omegaLeft * 1.07

    state.phaseLeft += omegaLeft * dtSec
    state.phaseRight += omegaRight * dtSec

    const ampLeft = 1.5 + state.wind * 2.8
    const ampRight = 1.8 + state.wind * 3.2

    const followLeft = state.curX * 11 - state.curY * 2.5
    const followRight = state.curX * 13 + state.curY * 2.8

    const drag = state.vxSmooth * 2.2

    const swingLeft =
      Math.sin(state.phaseLeft) * ampLeft +
      Math.sin(state.phaseLeft * 2.1 + 0.4) * (state.wind * 1.4) +
      drag

    const swingRight =
      Math.sin(state.phaseRight) * ampRight -
      Math.sin(state.phaseRight * 1.9 + 0.8) * (state.wind * 1.3) +
      drag * 0.8

    const leftAngle = followLeft + swingLeft
    const rightAngle = followRight + swingRight

    const leftScale = 1 + Math.abs(swingLeft) * 0.006 + state.wind * 0.008
    const rightScale = 1 + Math.abs(swingRight) * 0.006 + state.wind * 0.009

    leftPivot.setAttribute(
      'transform',
      `translate(52 91) rotate(${leftAngle.toFixed(2)}) scale(${leftScale.toFixed(3)}) translate(-52 -91)`
    )
    rightPivot.setAttribute(
      'transform',
      `translate(53 91) rotate(${rightAngle.toFixed(2)}) scale(${rightScale.toFixed(3)}) translate(-53 -91)`
    )

    const seedViewX = 106
    const seedViewY = 111
    const seedDist = Math.hypot(state.pointerViewX - seedViewX, state.pointerViewY - seedViewY)
    const seedProximity = clamp(1 - seedDist / 55, 0, 1)
    const seedBoost = 1 + seedProximity * 0.45 + state.wind * 0.12
    seedJs.setAttribute(
      'transform',
      `translate(98 103) scale(${seedBoost.toFixed(3)}) translate(-98 -103)`
    )

    aura.setAttribute('cx', state.pointerViewX.toFixed(2))
    aura.setAttribute('cy', state.pointerViewY.toFixed(2))
    aura.setAttribute('opacity', state.auraOpacity.toFixed(3))

    stage.style.transform =
      `perspective(900px) rotateX(${(-state.curY * 4).toFixed(2)}deg) rotateY(${(state.curX * 5).toFixed(2)}deg)`

    rafId = requestAnimationFrame(animate)
  }

  rafId = requestAnimationFrame(animate)

  onBeforeUnmount(() => {
    cancelAnimationFrame(rafId)
    window.removeEventListener('pointermove', onPointerMove)
  })
})
</script>

<style scoped>
.logo-stage {
  display: inline-block;
  perspective: 900px;
  will-change: transform;
}

.logo-wrap {
  width: clamp(260px, 42vw, 420px);
  height: clamp(260px, 42vw, 420px);
  max-width: 320px;
  max-height: 320px;
  filter: drop-shadow(0 18px 34px rgba(39, 135, 108, 0.18));
  animation: floatLogo 5.5s ease-in-out infinite;
}

.logo-wrap svg {
  width: 100%;
  height: 100%;
  display: block;
  overflow: visible;
}

.logo-svg .bg-disc {
  transform-box: fill-box;
  transform-origin: center;
  animation: discBreath 5s ease-in-out infinite;
}
.logo-svg .bg-ring {
  transform-box: fill-box;
  transform-origin: center;
  animation: ringPulse 4.2s ease-out infinite;
}

.logo-svg .leaf-left {
  transform-box: fill-box;
  transform-origin: 68% 100%;
  animation: leafLeftIn 0.9s cubic-bezier(.2,.8,.2,1) both;
}
.logo-svg .leaf-right {
  transform-box: fill-box;
  transform-origin: 0% 100%;
  animation: leafRightIn 0.9s cubic-bezier(.2,.8,.2,1) 0.18s both;
}

.leaf-left-pivot,
.leaf-right-pivot,
.seed-js {
  will-change: transform;
}

.logo-svg .vein {
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  animation: drawVein 1.1s ease-out 0.45s forwards;
}
.logo-svg .vein-right {
  animation-delay: 0.62s;
}
.logo-svg .river-base {
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  animation: drawRiver 1.2s ease-out 0.75s forwards;
}
.logo-svg .river-flow {
  stroke-dasharray: 12 28;
  animation: flowWater 2.2s linear 1.6s infinite;
  opacity: 0;
}
.logo-svg .seed-core {
  transform-box: fill-box;
  transform-origin: center;
  animation: seedGlow 2.8s ease-in-out 1.2s infinite;
}
.logo-svg .seed-halo {
  transform-box: fill-box;
  transform-origin: center;
  opacity: 0;
  animation: seedHalo 2.8s ease-out 1.2s infinite;
}
.cursor-aura {
  will-change: cx, cy, opacity;
}

@keyframes floatLogo {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-8px); }
}
@keyframes discBreath {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.035); }
}
@keyframes ringPulse {
  0% { transform: scale(0.92); opacity: 0.55; }
  70% { transform: scale(1.12); opacity: 0; }
  100% { transform: scale(1.12); opacity: 0; }
}
@keyframes leafLeftIn {
  from { opacity: 0; transform: rotate(-18deg) scale(0.72); }
  to   { opacity: 1; transform: rotate(0deg) scale(1); }
}
@keyframes leafRightIn {
  from { opacity: 0; transform: rotate(22deg) scale(0.72); }
  to   { opacity: 1; transform: rotate(0deg) scale(1); }
}
@keyframes drawVein { to { stroke-dashoffset: 0; } }
@keyframes drawRiver { to { stroke-dashoffset: 0; } }
@keyframes flowWater {
  0% { opacity: 0; stroke-dashoffset: 0; }
  10% { opacity: 0.9; }
  90% { opacity: 0.9; }
  100% { opacity: 0; stroke-dashoffset: -80; }
}
@keyframes seedGlow {
  0%, 100% { transform: scale(1); filter: drop-shadow(0 0 0 rgba(212,168,85,0)); }
  50% { transform: scale(1.25); filter: drop-shadow(0 0 8px rgba(212,168,85,.9)); }
}
@keyframes seedHalo {
  0% { transform: scale(1); opacity: 0.55; }
  80% { transform: scale(2.8); opacity: 0; }
  100% { transform: scale(2.8); opacity: 0; }
}

@media (prefers-reduced-motion: reduce) {
  .logo-wrap,
  .logo-svg * { animation: none !important; }
  .logo-svg .vein,
  .logo-svg .river-base { stroke-dashoffset: 0; }
  .logo-svg .river-flow { opacity: 0.75; }
  .logo-svg .seed-halo { opacity: 0; }
}
</style>
