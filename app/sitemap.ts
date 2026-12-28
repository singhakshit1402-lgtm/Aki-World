import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://ki-world.vercel.app';
  const lastModified = new Date('2026-12-29');
  return [
    {
      url: base,
      lastModified,
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${base}/?open=papers`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${base}/?open=bunk_sgpa`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${base}/?open=timetable`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${base}/?open=folders`,
      lastModified,
      changeFrequency: 'daily',
      priority: 0.8,
    },
  ];
}
