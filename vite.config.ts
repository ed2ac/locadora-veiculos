import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // escuta em todos os endereços: necessário para o navegador do Windows
    // acessar o app quando ele roda dentro do WSL
    host: true,
    port: 5173,
  },
})
