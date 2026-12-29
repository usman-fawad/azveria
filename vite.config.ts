import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { handleShopifyCheckoutRequest } from './server/shopifyCheckout';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'azveria-local-shopify-api',
        configureServer(server) {
          server.middlewares.use('/api/shopify-checkout', (req, res) => {
            void handleShopifyCheckoutRequest(req, res, {
              storeDomain: env.SHOPIFY_STORE_DOMAIN,
              privateToken: env.SHOPIFY_PRIVATE_TOKEN,
              apiVersion: env.SHOPIFY_API_VERSION,
            });
          });
        },
      },
    ],
    server: {
      watch: {
        ignored: [
          /(?:^|[\\/])azveria\.com[\\/](?:products|prodct showcase|magnet heart necklace|tulip bracelet)(?:[\\/]|$)/i,
        ],
      },
    },
  };
});
