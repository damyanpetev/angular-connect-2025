import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  // Base public path when served in production
  base: './',
  
  // Configure build options
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    // Keep the original directory structure
    copyPublicDir: true,
    // Enable minification explicitly
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: false,
        drop_debugger: true
      },
      output: {
        comments: false
      }
    },
    // Ensure node_modules are processed correctly
    commonjsOptions: {
      include: [/node_modules/],
    },
    // Preserve imports for dynamic loading
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
      },
      output: {
        // Ensure assets are placed in predictable locations
        assetFileNames: (assetInfo) => {
          const info = assetInfo.name.split('.');
          let extType = info[info.length - 1];
          
          if (/png|jpe?g|svg|gif|tiff|bmp|ico|webp/i.test(extType)) {
            extType = 'images';
          } else if (/woff|woff2|eot|ttf|otf/i.test(extType)) {
            extType = 'fonts';
          }
          
          return `assets/${extType}/[name]-[hash][extname]`;
        },
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
        // Configure code splitting for better performance
        manualChunks: (id) => {
          // Chunk for reveal.js core
          if (id.includes('reveal.js/dist/reveal')) {
            return 'reveal-core';
          }
          
          // Chunk for reveal.js plugins
          if (id.includes('reveal.js/plugin')) {
            return 'reveal-plugins';
          }
          
          // Chunk for lit libraries
          if (id.includes('lit') || id.includes('reactive-element')) {
            return 'lit-libs';
          }
          
          // Chunk for Ignite UI components
          if (id.includes('igniteui-webcomponents')) {
            return 'igniteui';
          }
          
          // Vendor chunk for remaining node_modules
          if (id.includes('node_modules')) {
            return 'vendor';
          }
        },
      }
    }
  },
  
  // Resolve configurations
  resolve: {
    alias: {
      // Define alias for common imports
      'lit': resolve(__dirname, 'node_modules/lit'),
      'lit-html': resolve(__dirname, 'node_modules/lit-html'),
      'lit-element': resolve(__dirname, 'node_modules/lit-element'),
      '@lit/reactive-element': resolve(__dirname, 'node_modules/@lit/reactive-element'),
      'reveal.js': resolve(__dirname, 'node_modules/reveal.js'),
    }
  },

  // Configure the server
  server: {
    port: 3000,
    open: true
  },

  // Handle asset imports
  assetsInclude: ['**/*.md', '**/*.json'],
  
  // Configure public assets to be copied as-is
  publicDir: 'public',
  
  // Additional configuration for JSON files
  plugins: [
    {
      name: 'json-loader',
      transform(code, id) {
        if (id.endsWith('.json')) {
          return {
            code: `export default ${code}`,
            map: null
          };
        }
      }
    }
  ],
  
  // Optimize dependencies
  optimizeDeps: {
    include: ['lit', 'lit-html', 'lit-element', '@lit/reactive-element']
  }
});
