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

// Do this as the first thing so that any code reading it knows the right env.
process.env.NODE_ENV = 'development';

// Makes the script crash on unhandled rejections instead of silently
// ignoring them. In the future, promise rejections that are not handled will
// terminate the Node.js process with a non-zero exit code.
process.on('unhandledRejection', err => {
  throw err;
});

// Ensure environment variables are read.
require('../config/env');

const fs = require('fs');
const chalk = require('chalk');
const { createServer } = require('vite');
const clearConsole = require('react-dev-utils/clearConsole');
const checkRequiredFiles = require('react-dev-utils/checkRequiredFiles');
const {
  choosePort,
  prepareUrls,
} = require('react-dev-utils/WebpackDevServerUtils');
const openBrowser = require('react-dev-utils/openBrowser');
const paths = require('../config/paths');
const createViteConfig = require('../config/vite.config');

const useYarn = fs.existsSync(paths.yarnLockFile);
const isInteractive = process.stdout.isTTY;

// Warn and crash if required files are missing
if (!checkRequiredFiles([paths.appHtml, paths.appIndexJs])) {
  process.exit(1);
}

// Tools like Cloud9 rely on this.
const DEFAULT_PORT = parseInt(process.env.PORT, 10) || 3000;
const HOST = process.env.HOST || '0.0.0.0';

// We attempt to use the default port but if it is busy, we offer the user to
// run on a different port. `detect()` Promise resolves to the next free port.
choosePort(HOST, DEFAULT_PORT)
  .then(async port => {
    if (port == null) {
      // We have not found a port.
      return;
    }

    const protocol = process.env.HTTPS === 'true' ? 'https' : 'http';
    const appName = require(paths.appPackageJson).name;
    const urls = prepareUrls(protocol, HOST, port);

    // Create Vite config
    const viteConfig = createViteConfig('development');

    // Override server config with chosen port
    viteConfig.server = viteConfig.server || {};
    viteConfig.server.port = port;
    viteConfig.server.host = HOST;
    viteConfig.server.strictPort = true;

    try {
      // Create Vite dev server
      const server = await createServer(viteConfig);

      // Start the server
      await server.listen();

      if (isInteractive) {
        clearConsole();
      }

      console.log(chalk.cyan('Starting the development server...\n'));
      console.log();
      console.log(`  ${chalk.bold('Local:')}            ${urls.localUrlForBrowser}`);
      if (urls.lanUrlForTerminal) {
        console.log(`  ${chalk.bold('On Your Network:')}  ${urls.lanUrlForTerminal}`);
      }
      console.log();
      console.log('Note that the development build is not optimized.');
      console.log(`To create a production build, use ${chalk.cyan(useYarn ? 'yarn build' : 'npm run build')}.`);
      console.log();

      openBrowser(urls.localUrlForBrowser);

      ['SIGINT', 'SIGTERM'].forEach(function(sig) {
        process.on(sig, async function() {
          await server.close();
          process.exit();
        });
      });
    } catch (err) {
      console.log(chalk.red('Failed to start development server.\n'));
      console.log(err);
      process.exit(1);
    }
  })
  .catch(err => {
    if (err && err.message) {
      console.log(err.message);
    }
    process.exit(1);
  });
