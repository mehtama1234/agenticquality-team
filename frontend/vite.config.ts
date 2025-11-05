import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174, // Different port from frontend-main-new to avoid conflicts
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@/components': path.resolve(__dirname, './src/components'),
      '@/lib': path.resolve(__dirname, './src/lib'),
      '@/hooks': path.resolve(__dirname, './src/hooks'),
      '@/services': path.resolve(__dirname, './src/services'),
      '@/types': path.resolve(__dirname, './src/types'),
      '@/contexts': path.resolve(__dirname, './src/contexts'),
      '@/data': path.resolve(__dirname, './src/data'),
      '@/config': path.resolve(__dirname, './src/config'),
      '@components': path.resolve(__dirname, './components'),
    },
  },
  build: {
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks: {
          // Vendor chunks
          'vendor-react': ['react', 'react-dom'],
          'vendor-ui': ['@radix-ui/react-dialog', '@radix-ui/react-dropdown-menu', '@radix-ui/react-select', '@radix-ui/react-tabs', '@radix-ui/react-slider'],
          'vendor-icons': ['lucide-react'],
          'vendor-styling': ['clsx', 'tailwind-merge', 'class-variance-authority'],
          'vendor-animation': ['framer-motion', 'react-spring'],
          'vendor-d3': ['d3'],
          'vendor-flow': ['reactflow'],

          // App chunks by feature area
          'quality-components': [
            './components/quality/LiveOperations',
            './components/quality/DataDrivenCommandCenter',
            './components/quality/QualitySystemBuilder',
            './components/quality/UnifiedClientPortal'
          ],
          'workflow-components': [
            './components/workflow/WorkflowShowcase',
            './components/workflow-builder/WorkflowCanvas'
          ],
          'agents-components': [
            './components/agents/AIAgentsDashboard',
            './components/pipeline-showcase/displays/AIAgentsDisplayEnhanced'
          ],
          'pipeline-components': [
            './components/pipeline-showcase/EnhancedConsolidatedPipelineShowcase'
          ]
        }
      }
    }
  },
  preview: {
    port: 4173,
    host: true
  }
});
