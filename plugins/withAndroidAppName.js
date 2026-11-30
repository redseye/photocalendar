// Sets the Android app label (strings.xml app_name), which Expo otherwise takes
// from expo.name. expo.name is kept ASCII because EAS names the iOS Xcode target
// after it, and eas-cli and the build server turn 「Ａ次元日曆」 into different
// names ('yuan' vs 'Ayuan'), which fails the iOS build. iOS gets its label from
// ios.infoPlist.CFBundleDisplayName in app.json.
const { AndroidConfig, withStringsXml } = require('expo/config-plugins');

module.exports = function withAndroidAppName(config, { name }) {
  return withStringsXml(config, (config) => {
    config.modResults = AndroidConfig.Strings.setStringItem(
      [AndroidConfig.Resources.buildResourceItem({ name: 'app_name', value: name })],
      config.modResults,
    );
    return config;
  });
};
