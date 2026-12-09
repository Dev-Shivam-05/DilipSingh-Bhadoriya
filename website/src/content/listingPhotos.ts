/**
 * Credits for listing photos that are NOT the owner's own photos of the property.
 *
 * Why: until the owner shares real photos, some listings show a licensed photo of the
 * surrounding area. Those must (a) be labelled so no buyer thinks it is the property itself,
 * and (b) carry the author + licence the Creative Commons terms require.
 * Photos not in this map are treated as the owner's own photos of the property.
 */
export type PhotoCredit = {
  caption: { en: string; gu: string; hi: string };
  author: string;
  license: string;
  licenseUrl: string | null;
  source: string;
};

export const AREA_PHOTOS: Record<string, PhotoCredit> = {
  "/images/listings/eru-circle-navsari.webp": {
    caption: { en: "Eru Circle, Navsari", gu: "એરુ સર્કલ, નવસારી", hi: "एरु सर्कल, नवसारी" },
    author: "Gazal world",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    source: "https://commons.wikimedia.org/wiki/File:Eru_Circle_Navsari.jpg",
  },
  "/images/listings/lunsikui-parsi-hospital.webp": {
    caption: { en: "Parsi Hospital, Lunsikui", gu: "પારસી હોસ્પિટલ, લુન્સીકુઈ", hi: "पारसी हॉस्पिटल, लुन्सीकुई" },
    author: "Rajruparel19",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    source: "https://commons.wikimedia.org/wiki/File:D.N.MEHTA_SARVAJANIK_HOSPITAL.jpg",
  },
  "/images/listings/navsari-district-village-road.webp": {
    caption: { en: "Village road, Navsari district", gu: "ગામડાનો રસ્તો, નવસારી જિલ્લો", hi: "गाँव की सड़क, नवसारी ज़िला" },
    author: "Tanmay2168",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    source: "https://commons.wikimedia.org/wiki/File:Bodvank_Road.jpg",
  },
  "/images/listings/navsari-mango-farm-bloom.webp": {
    caption: { en: "Mango farm, Navsari", gu: "આંબાની વાડી, નવસારી", hi: "आम का बाग, नवसारी" },
    author: "Jay Patel",
    license: "Public domain",
    licenseUrl: null,
    source: "https://commons.wikimedia.org/wiki/File:Mango_bloom.jpg",
  },
};

/** All photos for a listing: gallery first, legacy single imageUrl as fallback. */
export function listingPhotos(l: { images?: string[] | null; imageUrl?: string | null }): string[] {
  const list = (l.images ?? []).filter(Boolean);
  if (list.length) return list.slice(0, 10);
  return l.imageUrl ? [l.imageUrl] : [];
}
