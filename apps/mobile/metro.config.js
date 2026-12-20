const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const projectRoot  = __dirname;                            // apps/mobile
const monorepoRoot = path.resolve(projectRoot, '../..');   // Nexora/

const config = getDefaultConfig(projectRoot);

// Watch the monorepo so packages/shared resolves live
config.watchFolders = [monorepoRoot];

// Resolve modules: local workspace first, then monorepo root
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot,  'node_modules'),
  path.resolve(monorepoRoot, 'node_modules'),
];

// Ensure TypeScript extensions included
config.resolver.sourceExts = Array.from(
  new Set([...config.resolver.sourceExts, 'ts', 'tsx', 'js', 'jsx', 'json'])
);

module.exports = config;
