import { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://jinzangjiao.com'
  
  const routes = [
    '',
    '/archive',
    '/works',
    '/encyclopedia',
    '/community',
    '/rankings',
    '/contribute',
    '/submit',
    '/about',
    '/help',
    '/search',
    '/manufacturers',
  ]

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === '' ? 'daily' : 'weekly',
    priority: route === '' ? 1 : 0.8,
  }))
}
