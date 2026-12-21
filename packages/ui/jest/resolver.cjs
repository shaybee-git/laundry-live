// Reanimated's Jest resolver, minus one swap: its web AnimatedComponent
// expects DOM nodes, which React Native tests do not have. Everything else it
// swaps (initializers, mappers, …) is still needed so no native module loads.
const reanimatedResolver = require('react-native-reanimated/jest/resolver');

module.exports = (request, options) => {
  if (
    request.endsWith('css/component/AnimatedComponent') &&
    options.basedir.includes('react-native-reanimated')
  ) {
    return options.defaultResolver(request, options);
  }
  return reanimatedResolver(request, options);
};
