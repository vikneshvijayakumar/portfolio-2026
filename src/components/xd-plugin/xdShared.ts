/* Facts shared by the XD Converter pages, the routes and the data files. Keep them in sync with plugins/xd-to-figma/src/ui.js and license.js in the figma-plugins repo. */

/** On: the pages show the price, the launch offer and the free trial. Off: no price, plan or license talk at all, only features. Turn on at launch. */
export const XD_LIVE = false;

/** Launch offer until the end of Jan 31 2027 IST (18:30 UTC), when Creem expires XDLAUNCH2027 ($10 off). */
// ponytail: date check at render; the prerendered HTML and meta keep the offer until the next deploy after Feb 1.
export const XD_OFFER = Date.now() < Date.UTC(2027, 0, 31, 18, 30);
export const XD_FULL_PRICE = "$29";
export const XD_OFFER_PRICE = "$19";
export const XD_PRICE = XD_OFFER ? XD_OFFER_PRICE : XD_FULL_PRICE;
export const XD_OFFER_ENDS = "Jan 31";
export const XD_TRIAL_FRAMES = 3;
export const XD_DEVICES = 2;
export const XD_NAME = "XD Converter";
export const XD_DISCOUNT_CODE = "XDLAUNCH2027";
export const XD_OFFER_ENDS_LONG = "January 31, 2027";
