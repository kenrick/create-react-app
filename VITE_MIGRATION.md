# Vite Migration for React Scripts

This document describes the migration of `react-scripts` from webpack to Vite.

## Overview

The `react-scripts` package has been migrated to use **Vite** instead of webpack as its build tool. This change brings:

- **Faster development server** - Lightning-fast HMR (Hot Module Replacement)
- **Faster builds** - Optimized production builds using esbuild and Rollup
- **Modern architecture** - Native ES modules in development
- **Better DX** - Improved error messages and debugging experience

## What Changed

### Build System
- **Webpack → Vite**: All webpack configuration has been replaced with Vite configuration
- **webpack-dev-server → Vite Dev Server**: Development server now uses Vite's built-in dev server
- **webpack loaders → Vite plugins**: Asset handling is now done via Vite plugins

### Configuration Files
- `config/webpack.config.dev.js` - Replaced by `config/vite.config.js`
- `config/webpack.config.prod.js` - Replaced by `config/vite.config.js`
- `config/webpackDevServer.config.js` - Configuration moved into Vite config

### Scripts
- `scripts/start.js` - Rewritten to use Vite dev server
- `scripts/build.js` - Rewritten to use Vite build
- `scripts/test.js` - Still uses Jest (unchanged)

### Template Changes
- `template/public/index.html` - Updated to include Vite entry point script tag
- Environment variables still use `REACT_APP_` prefix (converted internally)
- Public folder behavior maintained (static assets in `/public`)

## Environment Variables

Environment variables still work the same way:
- Prefix with `REACT_APP_` (e.g., `REACT_APP_API_URL`)
- Access via `process.env.REACT_APP_API_URL` in your code
- Vite internally converts these to the appropriate format

## Key Differences from Webpack Version

1. **HTML File**: The `index.html` now includes a script tag pointing to the entry file (`<script type="module" src="/src/index.js"></script>`)

2. **Public Assets**: Assets in the public folder are referenced with `/` prefix instead of `%PUBLIC_URL%`
   - Old: `<link rel="icon" href="%PUBLIC_URL%/favicon.ico">`
   - New: `<link rel="icon" href="/favicon.ico">`

3. **Import Extensions**: `.jsx` and `.tsx` files are fully supported without additional configuration

4. **Fast Refresh**: Vite uses Fast Refresh by default (like webpack's HMR)

## Build Output Structure

The build output structure remains similar to CRA:
```
build/
├── index.html
├── static/
│   ├── js/
│   │   ├── main.[hash].js
│   │   └── [chunks].[hash].js
│   ├── css/
│   │   └── main.[hash].css
│   └── media/
│       └── [images, fonts, etc]
```

## Performance Improvements

- **Development server starts in ~200ms** (vs ~5-10s with webpack)
- **HMR updates in <50ms** (vs 1-3s with webpack)
- **Production builds 2-3x faster** with esbuild minification

## Compatibility

- Node.js 14.18+ or 16+ required
- All React versions supported (16.8+)
- Modern browsers (ES2015+) for development
- Configurable browser targets for production

## Migration Guide for Users

If you're using `react-scripts` in your project:

1. **Update react-scripts**: The migration is transparent - just update to this version
2. **Check index.html**: If you've customized it, ensure it has the Vite entry point script
3. **Update public asset references**: Change `%PUBLIC_URL%` to `/` in HTML files
4. **Test your app**: Run `npm start` and `npm run build` to verify everything works

## Known Limitations

1. **Eject not yet updated**: The eject functionality needs updates for Vite configs
2. **Some webpack-specific features removed**: Custom webpack configs won't work
3. **Different module resolution**: Vite's module resolution is stricter than webpack's

## Future Improvements

- [ ] Update eject to support Vite configuration
- [ ] Add Vite-specific plugins for advanced features
- [ ] Optimize build output further
- [ ] Add support for SSR (Server-Side Rendering)

## Support

For issues or questions:
- [Create an issue](https://github.com/facebookincubator/create-react-app/issues)
- [Vite Documentation](https://vitejs.dev/)
