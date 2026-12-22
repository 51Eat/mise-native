// The workbench bundles the package's components from ../src, so a change shows
// on the simulator without building dist/ or cutting a tag.
const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');
const { withStorybook } = require('@storybook/react-native/metro/withStorybook');
const remote = require('./scripts/remote-middleware');

const root = path.resolve(__dirname, '..');
const config = getDefaultConfig(__dirname);

config.watchFolders = [root];
// One copy of React and React Native: ../src resolves its packages as if it
// sat in the workbench, never from the package's own dev install.
const src = path.join(root, 'src') + path.sep;
const resolveRequest = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  const fromSrc = context.originModulePath.startsWith(src) && !moduleName.startsWith('.');
  const next = fromSrc ? { ...context, originModulePath: path.join(__dirname, 'index.js') } : context;
  return (resolveRequest ?? context.resolveRequest)(next, moduleName, platform);
};
const escape = (p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
config.resolver.blockList = [
  ...[config.resolver.blockList ?? []].flat(),
  new RegExp(`^${escape(path.join(root, 'node_modules'))}/.*`),
  new RegExp(`^${escape(path.join(root, 'dist'))}/.*`),
];

const enhance = config.server?.enhanceMiddleware;
config.server = {
  ...config.server,
  enhanceMiddleware: (middleware, server) => remote(enhance ? enhance(middleware, server) : middleware),
};

module.exports = withStorybook(config, { configPath: path.join(__dirname, '.rnstorybook') });
