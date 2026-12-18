import type { ImageSourcePropType } from "react-native";
import { COORD_IMAGE_DATA } from "./coords-image-data";
import { ITEM_IMAGE_DATA } from "./items-image-data";

// コーデ写真20枚・商品画像33枚。原本JPEGは assets/coords・assets/items に控え、
// GitHubへはUTF-8制約のため最適化data URIで同梱（色・明度は移送時に並列目視確認済み）。
const toSources = (data: Record<string, string>): Record<string, ImageSourcePropType> =>
  Object.fromEntries(Object.entries(data).map(([k, uri]) => [k, { uri }]));

export const COORD_IMAGES = toSources(COORD_IMAGE_DATA);
export const ITEM_IMAGES = toSources(ITEM_IMAGE_DATA);
