import { createRouter, createWebHashHistory } from 'vue-router'

export default createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/real-time-forecast',
      name: 'RealTimeForecast',
      component: () => import('../view/RealTimeForecast/index.vue'),
    },
    { path: '/:pathMatch(.*)*', redirect: '/real-time-forecast' },
  ],
})
