<template>
  <div class="cesiumComponentContainer">
    <div ref="globe" class="globe"></div>
    <div v-if="frames.length && !globeError" class="controllerContainer">
      <button class="button is-small is-dark" type="button" :disabled="frames.length < 2"
        :aria-label="t(playing ? 'realTimeForecast.pause' : 'realTimeForecast.play')"
        @click="playing = !playing">
        <vue-fontawesome :icon="playing ? 'circle-pause' : 'circle-play'" />
      </button>
      <b-slider v-model="index" :min="0" :max="Math.max(1, frames.length - 1)"
        :disabled="frames.length < 2" :aria-label="t('realTimeForecast.forecastDate')"
        :custom-formatter="value => frames[value]?.date ?? ''" />
      <span>{{ frames[index]?.date }}</span>
    </div>
    <p v-if="globeError || frameError" class="frameError" role="status">
      {{ t(globeError ? 'realTimeForecast.globeError' : 'realTimeForecast.frameError') }}
    </p>
  </div>
</template>

<script setup>
import * as Cesium from 'cesium'
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import fallbackBasemap from '@/assets/images/basemap_8k.webp'

const props = defineProps({
  frames: { type: Array, required: true },
})

const { t } = useI18n()
const globe = ref(null)
const index = ref(0)
const playing = ref(true)
const globeError = ref(false)
const frameError = ref(false)

let viewer
let forecastLayer
let frameRequest = 0
let timer

function removeForecastLayer() {
  if (forecastLayer) viewer.imageryLayers.remove(forecastLayer)
  forecastLayer = undefined
}

async function showFrame() {
  clearTimeout(timer)
  const request = ++frameRequest
  const frame = props.frames[index.value]
  frameError.value = false
  if (!viewer || !frame) return

  try {
    const provider = await Cesium.SingleTileImageryProvider.fromUrl(frame.url)
    if (request !== frameRequest) return
    removeForecastLayer()
    forecastLayer = viewer.imageryLayers.addImageryProvider(provider)
  } catch {
    if (request !== frameRequest) return
    removeForecastLayer()
    frameError.value = true
  }
  scheduleNextFrame()
}

function scheduleNextFrame() {
  clearTimeout(timer)
  if (!viewer || !playing.value || props.frames.length < 2) return
  timer = setTimeout(() => {
    index.value = (index.value + 1) % props.frames.length
  }, 2000)
}

async function useFallbackBasemap(baseLayer) {
  try {
    const provider = await Cesium.SingleTileImageryProvider.fromUrl(fallbackBasemap)
    if (!viewer) return
    viewer.imageryLayers.addImageryProvider(provider, 0)
    viewer.imageryLayers.remove(baseLayer)
  } catch {
    // Keep the tiles that have already loaded if the fallback cannot be opened.
  }
}

onMounted(() => {
  try {
    const provider = new Cesium.UrlTemplateImageryProvider({
      url: 'https://webst02.is.autonavi.com/appmaptile?style=6&x={x}&y={y}&z={z}',
      maximumLevel: 7,
      credit: '高德地图 (AutoNavi)',
    })
    const baseLayer = new Cesium.ImageryLayer(provider)
    viewer = new Cesium.Viewer(globe.value, {
      baseLayer,
      animation: false,
      baseLayerPicker: false,
      fullscreenButton: false,
      geocoder: false,
      homeButton: false,
      navigationHelpButton: false,
      sceneModePicker: false,
      timeline: false,
    })

    const removeListener = provider.errorEvent.addEventListener(() => {
      removeListener()
      void useFallbackBasemap(baseLayer)
    })

    viewer.scene.screenSpaceCameraController.minimumZoomDistance = 250000
    viewer.scene.screenSpaceCameraController.maximumZoomDistance = 20000000
    viewer.camera.setView({
      destination: Cesium.Cartesian3.fromDegrees(0, 90, 8000000),
      orientation: { heading: 0, pitch: -Cesium.Math.PI_OVER_TWO, roll: 0 },
    })
    void showFrame()
  } catch {
    globeError.value = true
  }
})

watch([() => props.frames, index], ([frames], [previousFrames]) => {
  if (frames !== previousFrames) {
    removeForecastLayer()
    if (index.value !== 0) {
      index.value = 0
      return
    }
  }
  void showFrame()
})
watch(playing, scheduleNextFrame)

onBeforeUnmount(() => {
  frameRequest += 1
  clearTimeout(timer)
  viewer?.destroy()
  viewer = undefined
})
</script>

<style scoped>
.cesiumComponentContainer {
  width: 100%;
}

.globe {
  width: 100%;
  height: 70vh;
  margin: 30px 0;
  overflow: hidden;
}

.controllerContainer {
  display: flex;
  align-items: center;
  gap: 16px;
  width: min(86vw, 1000px);
  margin: 0 auto;
  color: #fff;
}

.controllerContainer :deep(.b-slider) {
  flex: 1;
  margin: 0;
}

.frameError {
  color: #fff;
  text-align: center;
  margin: 12px 20px;
}
</style>
