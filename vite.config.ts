import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // 引擎更新频率低，单独缓存。仍由进入场景时的动态 import 触发加载。
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          includeDependenciesRecursively: false,
          groups: [
            { name: 'three-core', test: /three[\\/]build[\\/]three\.core\.js$/ },
            { name: 'three-webgl', test: /three[\\/]build[\\/]three\.module\.js$/ },
          ],
        },
      },
    },
  },
})
