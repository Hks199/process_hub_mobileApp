// Expo's Android package refactor passes Windows absolute paths to tinyglobby.
// Normalize only those patterns during this CLI process; do not alter packages.
if (process.platform === 'win32') {
  const { createRequire } = require('node:module');
  const fromExpo = createRequire(require.resolve('expo/package.json'));
  const fromPlugins = createRequire(fromExpo.resolve('@expo/config-plugins/package.json'));
  const glob = fromPlugins('tinyglobby');
  const original = glob.globSync;
  glob.globSync = (pattern, options) => original(
    typeof pattern === 'string' && /^[A-Za-z]:\\/.test(pattern) ? pattern.replace(/\\/g, '/') : pattern,
    options,
  );
}
