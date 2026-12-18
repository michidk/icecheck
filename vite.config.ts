import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import { nitro } from 'nitro/vite'
import type { Plugin } from 'vite'
import { defineConfig } from 'vite'
import { createDiagnosticRuntime, SECURITY_HEADERS } from './server/diagnostic-runtime.ts'

const allowedHosts = splitList(process.env.ALLOWED_HOSTS)

function diagnosticRuntimePlugin(): Plugin {
  const runtime = createDiagnosticRuntime()
  return {
    name: 'icecheck-diagnostic-runtime',
    configureServer(server) {
      server.middlewares.use(runtime.middleware)
    },
  }
}

export default defineConfig({
  server: {
    host: process.env.HOST || '0.0.0.0',
    port: Number(process.env.PORT || 4173),
    allowedHosts,
  },
  resolve: {
    tsconfigPaths: true,
  },
  plugins: [
    diagnosticRuntimePlugin(),
    tanstackStart({
      srcDirectory: 'src',
      spa: {
        enabled: true,
      },
    }),
    nitro({
      serverDir: 'server',
      routeRules: {
        '/**': { headers: SECURITY_HEADERS },
      },
    }),
    viteReact(),
  ],
})

function splitList(value = '') {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}
