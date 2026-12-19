import { configDefaults, defineConfig, mergeConfig } from 'vitest/config'
import viteConfig from './vite.config'

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      globals: true,
      exclude: [...configDefaults.exclude, '.netlify/**'],
      // The default worker pool fails to start here ("Vitest failed to find the runner"); VM threads work.
      pool: 'vmThreads',
      environment: 'jsdom',
      setupFiles: './src/test/setup.ts',
    },
  })
)
