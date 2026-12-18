// Hermes (the React Native JS engine) has no Intl.PluralRules, which use-intl
// needs for plural messages ("1 piece" / "8 pieces"). The polyfill installs
// itself only where it is missing, with the rules for our two languages.
import '@formatjs/intl-pluralrules/polyfill.js';
import '@formatjs/intl-pluralrules/locale-data/en.js';
import '@formatjs/intl-pluralrules/locale-data/ur.js';
