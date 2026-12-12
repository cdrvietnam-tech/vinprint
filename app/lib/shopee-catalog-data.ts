import raw from "./shopee-catalog.json";
import type {ShopProduct} from "./shopee-catalog";
/** Server-only catalog access: listing clients receive cards, not all descriptions. */
export const shopProducts:ShopProduct[]=raw;
