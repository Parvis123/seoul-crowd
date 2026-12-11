const path = require('node:path')
const { getDefaultConfig } = require('expo/metro-config')

const config = getDefaultConfig(__dirname)

// The model and the strings live beside this folder, in shared/, where the site reads them too.
// Metro only bundles files it watches, so it is told about that folder.
config.watchFolders = [path.resolve(__dirname, '../shared')]

// Files in shared/ import no packages, but the compiler adds its own helpers to them.
// shared/ has no node_modules, so those are looked up here.
config.resolver.nodeModulesPaths = [path.resolve(__dirname, 'node_modules')]

module.exports = config
