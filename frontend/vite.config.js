import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Com ADSENSE_CLIENT definida (ca-pub-XXXXXXXXXXXXXXXX), coloca no <head> o código que o
// Google AdSense procura para verificar o site.
function adsensePlugin() {
  return {
    name: 'receita-adsense',
    transformIndexHtml() {
      const client = (process.env.ADSENSE_CLIENT || '').trim()
      if (!client) return []
      return [
        { tag: 'meta', attrs: { name: 'google-adsense-account', content: client }, injectTo: 'head' },
        { tag: 'script', attrs: { async: true, crossorigin: 'anonymous', 'data-adsense': '1', src: `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}` }, injectTo: 'head' },
      ]
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), adsensePlugin()],
  server: {
    open: true
  }
})
