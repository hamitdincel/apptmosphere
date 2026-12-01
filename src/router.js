import { createRouter, createWebHistory, createMemoryHistory } from 'vue-router'
import HomePage from './pages/HomePage.vue'
import ServicePage from './pages/ServicePage.vue'
import NotFoundPage from './pages/NotFoundPage.vue'
import ServicesPage from './pages/ServicesPage.vue'
import ProjectsPage from './pages/ProjectsPage.vue'
import ProcessPage from './pages/ProcessPage.vue'
import FaqPage from './pages/FaqPage.vue'
import ContactPage from './pages/ContactPage.vue'
import { PAGE_PATHS } from '../shared/schema.js'

const page = (key, component) => ({ path: PAGE_PATHS[key], name: key, component, meta: { seo: 'page', page: key } })

// Hizmet sayfası rotaları içerikten üretilir
export function createAppRouter(content) {
  const routes = [
    { path: '/', name: 'home', component: HomePage, meta: { seo: 'home' } },
    page('hizmetler', ServicesPage),
    page('projeler', ProjectsPage),
    page('surec', ProcessPage),
    page('sss', FaqPage),
    page('iletisim', ContactPage),
    ...content.services.map(s => ({
      path: '/' + s.slug,
      name: 'service-' + s.slug,
      component: ServicePage,
      props: { slug: s.slug },
      meta: { seo: 'service', slug: s.slug }
    })),
    { path: '/:pathMatch(.*)*', name: 'notfound', component: NotFoundPage, meta: { seo: 'notfound' } }
  ]
  return createRouter({
    history: import.meta.env.SSR ? createMemoryHistory() : createWebHistory(),
    routes,
    scrollBehavior(to, _from, saved) {
      if (saved) return saved
      if (to.hash) return { el: to.hash, top: 80 }
      return { top: 0 }
    }
  })
}
