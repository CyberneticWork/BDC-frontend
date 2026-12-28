import config from "../config";

/** Origin for static /storage files (never include /index.php). */
export function mediaOrigin() {
  const raw = String(
    config?.apiBaseUrl || import.meta.env.VITE_API_BASE_URL || ""
  ).trim();
  if (!raw) {
    if (typeof window !== "undefined" && window.location?.origin) {
      return window.location.origin.replace(/\/$/, "");
    }
    return "";
  }
  return raw
    .replace(/\/$/, "")
    .replace(/\/index\.php$/i, "");
}

/**
 * Remap legacy tenant API hosts onto the live API baked into this frontend
 * (apibdchr.insourceit.cc for BDC).
 */
export function remapLegacyMediaHost(url) {
  const value = String(url || "");
  if (!value) return value;
  const live = mediaOrigin() || "https://apibdchr.insourceit.cc";
  try {
    return value
      // Sunfolanka — old cyberneticde hosts
      .replace(
        /https?:\/\/(api)?sunfohr\.cyberneticde\.site/gi,
        live
      )
      .replace(
        /https?:\/\/apisunfohr\.cyberneticde\.site/gi,
        live
      )
      .replace(
        /https?:\/\/apisunfohr\.insourceit\.cc\/index\.php(?=\/storage\/)/gi,
        live
      )
      // Hilburn leftovers that may still be stored in media URLs
      .replace(
        /https?:\/\/(api)?hilburn\.cyberneticde\.site/gi,
        "https://apihilburn.insourceit.cc"
      )
      .replace(
        /https?:\/\/apihilburn\.insourceit\.cc\/index\.php(?=\/storage\/)/gi,
        "https://apihilburn.insourceit.cc"
      )
      // Urban Eats leftovers — remap old cyberneticde host to live insourceit host
      .replace(
        /https?:\/\/(api)?urbanhr\.cyberneticde\.site/gi,
        "https://apiurbanhr.insourceit.cc"
      )
      .replace(
        /https?:\/\/apiurbanhr\.insourceit\.cc\/index\.php(?=\/storage\/)/gi,
        "https://apiurbanhr.insourceit.cc"
      )
      // BDC leftovers — remap old cyberneticde host to live insourceit host
      .replace(
        /https?:\/\/(api)?bdchr(new)?\.cyberneticde\.site/gi,
        "https://apibdchr.insourceit.cc"
      )
      .replace(
        /https?:\/\/apibdchr\.insourceit\.cc\/index\.php(?=\/storage\/)/gi,
        "https://apibdchr.insourceit.cc"
      );
  } catch {
    return value;
  }
}

function isFirebaseStorageUrl(url) {
  return /https?:\/\/(firebasestorage\.googleapis\.com|storage\.googleapis\.com)\//i.test(
    String(url || "")
  );
}

/** Proxy Firebase files through the live API (avoids browser 402/CORS on direct GCS links). */
export function firebaseProxyUrl(url) {
  const value = remapLegacyMediaHost(String(url || "").trim());
  if (!value || !isFirebaseStorageUrl(value)) return value;
  const origin = mediaOrigin();
  if (!origin) return value;
  // PATH_INFO — ?__lr= drops on several insourceit nginx hosts (same as Firebase upload).
  return `${origin}/index.php/api/public/firebase-media?u=${encodeURIComponent(value)}`;
}

/**
 * Resolve profile photos / local storage paths for <img src>.
 * Absolute http(s)/blob/data URLs pass through (with legacy host remap).
 * Firebase Storage URLs are rewritten through the API proxy.
 * Relative paths become {apiOrigin}/storage/{path} — never .../index.php/storage/...
 */
export function mediaUrl(path) {
  if (!path) return "";
  const value = String(path).trim();
  if (!value) return "";

  if (value.startsWith("blob:") || value.startsWith("data:")) {
    return value;
  }

  if (/^https?:\/\//i.test(value)) {
    const remapped = remapLegacyMediaHost(value);
    if (isFirebaseStorageUrl(remapped)) {
      return firebaseProxyUrl(remapped);
    }
    return remapped;
  }

  const origin = mediaOrigin();
  const cleaned = value.replace(/^\/+/, "");
  if (cleaned.startsWith("storage/")) {
    return origin ? `${origin}/${cleaned}` : `/${cleaned}`;
  }
  return origin ? `${origin}/storage/${cleaned}` : `/storage/${cleaned}`;
}
