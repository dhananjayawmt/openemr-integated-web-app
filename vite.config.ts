import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import mkcert from 'vite-plugin-mkcert'

// If you’ll use the local token-exchange server below,
// we proxy /oauth/* to it, and /fhir/* to OpenEMR.
export default defineConfig({
    plugins: [react(), mkcert()],
    server: {
        https: true,
        host: 'localhost',
        port: 5173,
        strictPort: true,
        proxy: {
            // Local secure proxy for token exchange (confidential client)
            '/oauth': {
                target: 'https://localhost:8443',
                changeOrigin: true,
                secure: false, // allow mkcert cert
            },
            // Optional: proxy FHIR calls to your OpenEMR FHIR base
            '/fhir': {
                target: 'https://emr.docfico.com',
                changeOrigin: true,
                secure: true,
                rewrite: (p) => p.replace(/^\/fhir/, '/apis/default/fhir'),
            },
        },
    },
})
