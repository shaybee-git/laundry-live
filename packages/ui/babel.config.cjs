// Only used by Jest (jest-expo). Apps compile this package with their own Babel config.
module.exports = function (api) {
  api.cache(true);
  return { presets: ['babel-preset-expo'] };
};
