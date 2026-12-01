import { inject } from 'vue'

// Sitenin tüm içeriği (veritabanından gelir). Sunucuda SSR sırasında,
// tarayıcıda sayfaya gömülü JSON'dan sağlanır.
export const CONTENT_KEY = Symbol('content')
export const useContent = () => inject(CONTENT_KEY)

export const SITE_URL = __SITE_URL__.replace(/\/$/, '')
