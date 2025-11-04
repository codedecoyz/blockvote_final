const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Configure for monorepo structure
config.watchFolders = [
  // Add the root directory to watch for changes
  require('path').resolve(__dirname, '../..'),
];

config.resolver.nodeModulesPaths = [
  require('path').resolve(__dirname, 'node_modules'),
  require('path').resolve(__dirname, '../../node_modules'),
];

// Configure alias for absolute imports
config.resolver.alias = {
  '@': require('path').resolve(__dirname, 'src'),
};

module.exports = config;