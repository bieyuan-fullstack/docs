<script setup>
import { ref, onMounted, onBeforeUnmount, watch, shallowRef } from 'vue'

const props = defineProps({
  src: { type: String, required: true },
  isM3u8: { type: Boolean, default: false },
  poster: { type: String, default: '' },
  autoplay: { type: Boolean, default: false },
  muted: { type: Boolean, default: false },
  loop: { type: Boolean, default: false },
  controls: { type: Boolean, default: true },
  danmaku: { type: Boolean, default: false },
  p2p: { type: Boolean, default: true },
  aiWatermark: { type: Boolean, default: false },
  aiChat: { type: Boolean, default: false },
  cast: { type: Boolean, default: true },
  pip: { type: Boolean, default: true },
})

const containerRef = ref(null)
const byplayer = shallowRef(null)
let player = null

const init = async () => {
  if (!containerRef.value) return
  if (!byplayer.value) {
    const mod = await import('../vendor/byplayer.esm.js')
    byplayer.value = mod.default
  }
  if (player) {
    player.destroy()
    player = null
  }
  player = new byplayer.value({
    container: containerRef.value,
    src: props.src,
    isM3u8: props.isM3u8,
    poster: props.poster,
    autoplay: props.autoplay,
    muted: props.muted,
    loop: props.loop,
    controls: props.controls,
    danmaku: props.danmaku,
    p2p: props.p2p,
    aiWatermark: props.aiWatermark,
    aiChat: props.aiChat,
    cast: props.cast,
    pip: props.pip,
  })
}

onMounted(init)
watch(() => props.src, init)
onBeforeUnmount(() => {
  if (player) {
    player.destroy()
    player = null
  }
})
</script>

<template>
  <div class="byplayer-wrapper">
    <div ref="containerRef" class="byplayer-container" />
  </div>
</template>

<style scoped>
.byplayer-wrapper {
  width: 100%;
  aspect-ratio: 16 / 9;
  background: #000;
  border-radius: 8px;
  overflow: hidden;
}
.byplayer-container {
  width: 100%;
  height: 100%;
}
</style>
