// Stand-in for the two react-native-web style helpers Reanimated imports for
// web. Under Jest they are loaded but never called: nothing renders to a DOM.
module.exports = {
  __esModule: true,
  default: (style) => style,
  createTransformValue: (value) => value,
  createTextShadowValue: () => undefined,
};
