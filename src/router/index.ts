import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('../views/PageHome.vue'),
    },
    {
      path: '/organisation',
      name: 'organisation',
      component: () => import('../views/PageOrganisation.vue'),
    },
    {
      path: '/settings',
      name: 'settings',
      component: () => import('../views/PageSettings.vue'),
    },
    {
      path: '/packages/new',
      name: 'service-package-create',
      component: () => import('../views/PageServicePackageCreate.vue'),
    },
  ],
})

export default router
