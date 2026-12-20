import path from "node:path";

export const assetsPath = path.join(import.meta.dirname, "assets");
export { appIcon, shortcutIcon } from "./lib/sharp.js";
export { templates } from "./lib/nunjucks.js";
export { scripts, styles } from "./lib/assets.js";
export { tagInputSanitizer } from "./lib/utils/validation.js";
export {
  defaultThemeColor,
  getBackgroundColor,
  getThemeColor,
} from "./lib/utils/theme.js";
