'use strict';

// Development only. Reuse the application compiler and let webpack-dev-server
// handle its own v5 middleware, WebSocket client and shutdown lifecycle.
function options({ host, port, proxy, https }) {
  const paths = require('react-scripts/config/paths');
  const publicPath = paths.publicUrlOrPath;
  const sourceMap = require('react-dev-utils/evalSourceMapMiddleware');
  const resetWorker = require('react-dev-utils/noopServiceWorkerMiddleware');
  return {
    host, port,
    server: https ? { type: 'https', options: https === true ? {} : https } : 'http',
    allowedHosts: 'auto',
    compress: true,
    static: { directory: paths.appPublic, publicPath },
    historyApiFallback: { disableDotRule: true, index: publicPath },
    devMiddleware: { publicPath: publicPath.slice(0, -1) },
    client: {
      overlay: { errors: true, warnings: false },
      webSocketURL: {
        hostname: process.env.WDS_SOCKET_HOST,
        pathname: process.env.WDS_SOCKET_PATH,
        port: process.env.WDS_SOCKET_PORT,
      },
    },
    proxy: [{ context: ['/api/', '/downloads/'], target: proxy, changeOrigin: true, secure: true }],
    setupMiddlewares(middlewares, server) {
      const assets = middlewares.findIndex(item => item.name === 'webpack-dev-middleware');
      if (assets < 0) throw new Error('Missing development asset middleware');
      middlewares.splice(assets, 0, sourceMap(server), resetWorker(publicPath));
      return middlewares;
    },
  };
}

async function start() {
  process.env.BABEL_ENV = process.env.NODE_ENV = 'development';
  require('react-scripts/config/env');
  const webpack = require('webpack');
  const Server = require('webpack-dev-server');
  const { choosePort, prepareUrls, createCompiler } = require('react-dev-utils/WebpackDevServerUtils');
  const meta = require('../package.json');
  const host = process.env.HOST || '127.0.0.1';
  const port = await choosePort(host, Number(process.env.PORT || 3000));
  if (port == null) return;
  const https = require('react-scripts/config/getHttpsConfig')();
  const urls = prepareUrls(https ? 'https' : 'http', host, port);
  const config = require('react-scripts/config/webpack.config')('development');
  const compiler = createCompiler({ appName: meta.name, config, urls, webpack, useYarn: false, useTypeScript: false });
  const server = new Server(options({ host, port, proxy: meta.proxy, https }), compiler);
  await server.start();
  require('react-dev-utils/openBrowser')(urls.localUrlForBrowser);
}

module.exports = { options };
if (require.main === module) start().catch(error => {
  console.error(error);
  process.exit(1);
});
