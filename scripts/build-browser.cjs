'use strict';

// Use the pinned react-scripts build, including its public asset copy, CI
// checks and error handling. Scope the extra plugin to this Node process.
process.env.BABEL_ENV = 'production';
process.env.NODE_ENV = 'production';
require('react-scripts/config/env');
const PortableBrowserAssets = require('./portable-browser-assets.cjs');
const configPath = require.resolve('react-scripts/config/webpack.config');
const createConfig = require(configPath);
require.cache[configPath].exports = mode => {
  const config = createConfig(mode);
  config.plugins.push(new PortableBrowserAssets());
  return config;
};
require('react-scripts/scripts/build');
