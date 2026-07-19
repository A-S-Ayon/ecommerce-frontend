import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/auth': 'https://e-commerce-management-lhdp.onrender.com',
      '/products': 'https://e-commerce-management-lhdp.onrender.com',
      '/categories': 'https://e-commerce-management-lhdp.onrender.com',
      '/cart': 'https://e-commerce-management-lhdp.onrender.com',
      '/orders': 'https://e-commerce-management-lhdp.onrender.com',
      '/wallet': 'https://e-commerce-management-lhdp.onrender.com',
      '/addresses': 'https://e-commerce-management-lhdp.onrender.com',
      '/reviews': 'https://e-commerce-management-lhdp.onrender.com',
      '/wishlist': 'https://e-commerce-management-lhdp.onrender.com',
    },
  },
})
