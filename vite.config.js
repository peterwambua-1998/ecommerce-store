import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from "path"

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const wcUrl = env.VITE_WC_URL || '';

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    server: {
      port: 5173,
      host: '0.0.0.0',
      allowedHosts: ['traditional-fitness-composite-battery.trycloudflare.com'],
      // Proxy /wp-json to your WordPress site to avoid CORS in dev
      ...(wcUrl && {
        proxy: {
          '/wp-json': {
            target: wcUrl,
            changeOrigin: true,
            secure: wcUrl.startsWith('https'),
            cookieDomainRewrite: 'localhost',
          },
        },
      }),
    },
  };
});

