<template>
  <div class="realTimeForecastContainer">
    <b-section class="switcherSection">
      <div class="forecastModes">
        <button v-for="mode in modes" :key="mode.value" type="button"
          :aria-pressed="type === mode.value" @click="type = mode.value">
          {{ t(mode.label) }}
        </button>
      </div>
    </b-section>
    <Sphere :frames="frames" />
    <p class="forecastStatus" role="status">
      <template v-if="loading">{{ t('realTimeForecast.loadingImages') }}</template>
      <template v-else-if="failed">{{ t('realTimeForecast.indexError') }}</template>
      <template v-else-if="!frames.length">{{ t('realTimeForecast.noImages') }}</template>
      <template v-else>{{ t('realTimeForecast.issued', { date: forecast[type].issued }) }}</template>
    </p>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const modes = [
  { value: 'daily', label: 'realTimeForecast.future14Days' },
  { value: 'monthly', label: 'realTimeForecast.future12Months' },
]
const type = ref('daily')
const forecast = ref({})
const loading = ref(true)
const failed = ref(false)
const resourceRoot = import.meta.env.BASE_URL + 'forecast/'
const frames = computed(() => (forecast.value[type.value]?.frames ?? []).map(frame => ({
  date: frame.date,
  url: resourceRoot + frame.path,
})))

onMounted(async () => {
  try {
    const response = await fetch(resourceRoot + 'index.json', { cache: 'no-cache' })
    if (!response.ok) throw new Error('Forecast index could not be loaded')
    forecast.value = await response.json()
  } catch {
    failed.value = true
  } finally {
    loading.value = false
  }
})
</script>

<style scoped lang="scss">
.realTimeForecastContainer {
  position: relative;
  width: 100%;

  .forecastStatus {
    color: #fff;
    text-align: center;
    margin: 12px 20px;
  }

  .switcherSection {
    position: absolute;
    top: 0;
    left: 10%;
    z-index: 2;

    .forecastModes {
      display: flex;

      button {
        padding: 6px 12px;
        border: 1px solid #fff;
        background: #172433;
        color: #fff;
        cursor: pointer;
      }

      button:first-child {
        border-radius: 4px 0 0 4px;
      }

      button:last-child {
        border-radius: 0 4px 4px 0;
      }

      button[aria-pressed="true"],
      button:hover {
        background-color: var(--color-primary);
      }
    }
  }
}
</style>
