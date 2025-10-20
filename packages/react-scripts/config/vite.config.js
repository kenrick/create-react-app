// @remove-on-eject-begin
/**
 * Copyright (c) 2015-present, Facebook, Inc.
 * All rights reserved.
 *
 * This source code is licensed under the BSD-style license found in the
 * LICENSE file in the root directory of this source tree. An additional grant
 * of patent rights can be found in the PATENTS file in the same directory.
 */
// @remove-on-eject-end
'use strict';

const { defineConfig } = require('vite');
const react = require('@vitejs/plugin-react');
const path = require('path');
const fs = require('fs');
const paths = require('./paths');
const getClientEnvironment = require('./env');

module.exports = function createViteConfig(mode) {
  const isEnvDevelopment = mode === 'development';
  const isEnvProduction = mode === 'production';

  // Get environment variables to inject into our app.
  const publicUrl = isEnvProduction
    ? paths.servedPath.slice(0, -1)
    : '';
  const env = getClientEnvironment(publicUrl);

  // Convert REACT_APP_ env vars to VITE_ format for Vite
  const processEnv = {};
  Object.keys(env.raw).forEach(key => {
    processEnv[`process.env.${key}`] = JSON.stringify(env.raw[key]);
  });

  return defineConfig({
    mode,
    root: paths.appPath,
    publicDir: paths.appPublic,

    // Set the path to index.html
    // In Vite, the HTML file should reference the entry point
    // We'll use a plugin to inject the script tag if needed

    // Entry point
    build: {
      outDir: paths.appBuild,
      assetsDir: 'static',
      sourcemap: isEnvProduction ? false : true,
      // Increase chunk size warning limit
      chunkSizeWarningLimit: 1000,
      rollupOptions: {
        input: paths.appHtml,
        output: {
          manualChunks: undefined,
          // Match CRA's output structure
          entryFileNames: 'static/js/[name].[hash].js',
          chunkFileNames: 'static/js/[name].[hash].js',
          assetFileNames: (assetInfo) => {
            const info = assetInfo.name.split('.');
            const ext = info[info.length - 1];
            if (/\.(png|jpe?g|gif|svg|webp|ico)$/i.test(assetInfo.name)) {
              return `static/media/[name].[hash][extname]`;
            }
            if (/\.css$/i.test(assetInfo.name)) {
              return `static/css/[name].[hash][extname]`;
            }
            return `static/media/[name].[hash][extname]`;
          },
        },
      },
      // Improve build performance
      minify: isEnvProduction ? 'esbuild' : false,
      target: 'es2015',
    },

    // Dev server configuration
    server: {
      port: parseInt(process.env.PORT, 10) || 3000,
      host: process.env.HOST || '0.0.0.0',
      open: true,
      strictPort: false,
      https: process.env.HTTPS === 'true',
      // Proxy configuration
      proxy: getProxyConfig(),
    },

    // Plugin configuration
    plugins: [
      react({
        // Use automatic JSX runtime
        jsxRuntime: 'automatic',
        // Fast refresh
        fastRefresh: true,
        babel: {
          plugins: [],
        },
      }),
      // Custom plugin to handle public/index.html location
      {
        name: 'html-transform',
        configureServer(server) {
          // Serve index.html from public folder
          return () => {
            server.middlewares.use((req, res, next) => {
              if (req.url === '/' || req.url === '/index.html') {
                req.url = '/index.html';
              }
              next();
            });
          };
        },
      },
    ],

    // Define global constants
    define: processEnv,

    // Resolve configuration
    resolve: {
      extensions: ['.mjs', '.js', '.jsx', '.json', '.ts', '.tsx'],
      alias: {
        // Add any aliases here if needed
      },
    },

    // CSS configuration
    css: {
      modules: {
        localsConvention: 'camelCase',
      },
      postcss: {
        plugins: [
          require('autoprefixer'),
        ],
      },
    },

    // Optimize deps
    optimizeDeps: {
      include: ['react', 'react-dom'],
    },

    // ESLint - handled separately via eslint command
  });
};

function getProxyConfig() {
  const appPackageJson = paths.appPackageJson;

  if (!fs.existsSync(appPackageJson)) {
    return undefined;
  }

  const pkg = require(appPackageJson);

  if (!pkg.proxy) {
    return undefined;
  }

  // Simple proxy string
  if (typeof pkg.proxy === 'string') {
    return {
      '/api': {
        target: pkg.proxy,
        changeOrigin: true,
        secure: false,
      },
    };
  }

  // Complex proxy object
  return pkg.proxy;
}
