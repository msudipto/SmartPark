const { withAppBuildGradle, withProjectBuildGradle } = require('expo/config-plugins');

// Stripe 0.81.0 declares Issuing as compileOnly. Android release lint still
// resolves its private Google SDK. Limit the upstream exclusion to that edge.
// https://github.com/stripe/stripe-react-native/issues/2084
const issuingDependencyFix = `
subprojects {
  configurations.matching { it.name == "compileOnly" }.all { config ->
    config.dependencies.withType(ExternalModuleDependency).all { dep ->
      if (dep.group == "com.stripe" && dep.name == "stripe-android-issuing-push-provisioning") {
        dep.exclude(group: "com.google.android.gms", module: "play-services-tapandpay")
      }
    }
  }
}
`;

module.exports = function withStripeIssuingFix(config) {
  config = withProjectBuildGradle(config, (config) => {
    if (!config.modResults.contents.includes(issuingDependencyFix)) {
      config.modResults.contents += issuingDependencyFix;
    }
    return config;
  });

  return withAppBuildGradle(config, (config) => {
    const rules = "android.buildTypes.release.proguardFile(rootProject.file('../plugins/stripe-issuing.pro'))";
    if (!config.modResults.contents.includes(rules)) {
      config.modResults.contents += '\n' + rules + '\n';
    }
    return config;
  });
};
