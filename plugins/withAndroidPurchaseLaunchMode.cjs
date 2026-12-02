const { withAndroidManifest } = require("@expo/config-plugins");

module.exports = function withAndroidPurchaseLaunchMode(config) {
  return withAndroidManifest(config, (nextConfig) => {
    const application = nextConfig.modResults.manifest.application?.[0];
    const mainActivity = application?.activity?.find((activity) =>
      activity.$?.["android:name"] === ".MainActivity" ||
      activity.$?.["android:name"]?.endsWith(".MainActivity")
    );

    if (mainActivity) {
      mainActivity.$["android:launchMode"] = "standard";
    }
    return nextConfig;
  });
};
