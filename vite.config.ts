import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { CATALOG_QUERY } from './src/services/shopifyQueries';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const domain = (
    env.VITE_SHOPIFY_STORE_DOMAIN ||
    process.env.VITE_SHOPIFY_STORE_DOMAIN ||
    'ftiqwu-sx.myshopify.com'
  )
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/\/+$/, '');
  const token = (
    env.VITE_SHOPIFY_STOREFRONT_TOKEN ||
    process.env.VITE_SHOPIFY_STOREFRONT_TOKEN ||
    '897ca404dcb6fc0e62482783ab47b00b'
  ).trim();
  const version = (
    env.VITE_SHOPIFY_API_VERSION ||
    process.env.VITE_SHOPIFY_API_VERSION ||
    '2026-10'
  ).trim();
  const endpoint = `https://${domain}/api/${version}/graphql.json`;

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'azveria-head-catalog-prefetch',
        transformIndexHtml(html) {
          const inlineScript = `<script>window.__azveriaCatalogPrefetch=(function(){try{return fetch(${JSON.stringify(
            endpoint
          )},{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Storefront-Access-Token":${JSON.stringify(
            token
          )}},body:JSON.stringify({query:${JSON.stringify(
            CATALOG_QUERY.replace(/\s+/g, ' ').trim()
          )}})}).then(function(r){return r.ok?r.json():null}).catch(function(){return null})}catch(e){return null}})();</script>`;
          return html.replace('<!--SHOPIFY_PREFETCH-->', inlineScript);
        },
      },
      {
        name: 'azveria-meta-pixel',
        transformIndexHtml: {
          order: 'post',
          handler(html) {
            const pixelSnippet = `<!-- Meta Pixel Code -->
<script>
!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '1941465990629955');
fbq('track', 'PageView');
</script>
<noscript><img height="1" width="1" style="display:none"
src="https://www.facebook.com/tr?id=1941465990629955&ev=PageView&noscript=1"
/></noscript>
<!-- End Meta Pixel Code -->`;
            return html.replace('<!--META_PIXEL-->', pixelSnippet);
          },
        },
      },
    ],
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return undefined;
            if (
              id.includes('/react/') ||
              id.includes('\\react\\') ||
              id.includes('/react-dom/') ||
              id.includes('\\react-dom\\') ||
              id.includes('/scheduler/') ||
              id.includes('\\scheduler\\')
            ) {
              return 'vendor-react';
            }
            if (id.includes('lucide-react')) {
              return 'vendor-icons';
            }
            return 'vendor';
          },
        },
      },
    },
    server: {
      watch: {
        ignored: [
          /(?:^|[\\/])azveria\.com[\\/](?:products|prodct showcase|magnet heart necklace|tulip bracelet)(?:[\\/]|$)/i,
        ],
      },
    },
  };
});
