module.exports = ({ config }) => {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY?.trim();
  return {
    ...config,
    extra: { ...config.extra, androidMapsEnabled: Boolean(apiKey) },
    plugins: [
      ...(config.plugins ?? []),
      ...(apiKey ? [['react-native-maps', { androidGoogleMapsApiKey: apiKey }]] : []),
    ],
  };
};
