// Metro = Expo'nun kod paketleyicisi.
// Hesap motoru repo kökündeki engine/ klasöründe duruyor ve index.html ile ortak.
// Burada Metro'ya o klasörü de okumasını ve paketleri app/node_modules'ta aramasını söylüyoruz,
// böylece motorun tek bir kopyası olur.
const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const projectRoot = __dirname;
const repoRoot = path.resolve(projectRoot, '..');

const config = getDefaultConfig(projectRoot);
config.watchFolders = [path.join(repoRoot, 'engine'), path.join(repoRoot, 'vendor'), path.join(repoRoot, 'content'), path.join(repoRoot, 'assets', 'illustrasyon')];
config.resolver.nodeModulesPaths = [path.join(projectRoot, 'node_modules')];

module.exports = config;
