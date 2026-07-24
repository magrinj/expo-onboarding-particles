module.exports = function (api) {
  api.cache(true);
  return {
    presets: ["babel-preset-expo"],
    // Reanimated 4: the worklets plugin replaces 'react-native-reanimated/plugin'. Must stay last.
    plugins: ["react-native-worklets/plugin"],
  };
};
