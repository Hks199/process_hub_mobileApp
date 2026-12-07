const fs = require('node:fs');
const path = require('node:path');

// Expo may clear an existing native project in CI mode. Preserve local changes.
if (fs.existsSync(path.resolve('android'))) {
  console.error('An android directory already exists. Review it before running prebuild; it was left unchanged.');
  process.exitCode = 1;
} else {
  require('./expo-windows-glob-fix.cjs');
  const cli = require.resolve('expo/bin/cli');
  process.argv = [process.execPath, cli, 'prebuild', '--platform', 'android', '--no-install'];
  require(cli);
}
