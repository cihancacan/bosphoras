/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: { unoptimized: true },
  // HTTP language complements the locale-specific main content and client
  // document language. Keep static rendering and existing routes intact.
  async headers() {
    const languages = { en:'en', ru:'ru', ar:'ar', de:'de', tr:'tr', es:'es', it:'it', pt:'pt-BR', zh:'zh-CN' };
    // Canonical booking entries have translated paths distinct from guide URLs.
    const bookingEntries={'/voyages':'fr','/en/trips':'en','/de/reisen':'de','/tr/seyahat':'tr','/es/viajes':'es','/it/viaggi':'it','/pt/viagens':'pt-BR','/ru/puteshestviya':'ru','/ar/rihlat':'ar','/zh/trips':'zh-CN'};
    return [
      ...Object.entries(bookingEntries).map(([source,value])=>({source,headers:[{key:'Content-Language',value}]})),
      { source: '/travel/:path*', headers: [{ key:'Content-Language', value:'fr' }] },
      ...Object.entries(languages).map(([prefix, language]) => ({
        source: '/' + prefix + '/travel/:path*',
        headers: [{ key:'Content-Language', value:language }],
      })),
    ];
  },
  async redirects() {
    return [{source:'/sitemap-nuitee.xml',destination:'/sitemap.xml',permanent:true}, ...require('./data/seo-redirects.json').map((redirect) => ({
      ...redirect,
      source: encodeURI(redirect.source),
      destination: encodeURI(redirect.destination),
    }))];
  },
};

module.exports = nextConfig;
