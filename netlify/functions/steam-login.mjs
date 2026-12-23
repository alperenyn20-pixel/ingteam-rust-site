import { URL } from "node:url";

export default async (request) => {
  const siteUrl = new URL(request.url).origin;
  const returnTo = new URL(request.url).searchParams.get("return") || "/";
  const safeReturn = returnTo.startsWith("/") && !returnTo.startsWith("//") ? returnTo : "/";
  const callbackUrl = new URL("/.netlify/functions/steam-callback", siteUrl);
  const steamLoginUrl = new URL("https://steamcommunity.com/openid/login");
  const params = {
    "openid.ns": "http://specs.openid.net/auth/2.0",
    "openid.mode": "checkid_setup",
    "openid.return_to": callbackUrl.toString() + "?return=" + encodeURIComponent(safeReturn),
    "openid.realm": siteUrl,
    "openid.identity": "http://specs.openid.net/auth/2.0/identifier_select",
    "openid.claimed_id": "http://specs.openid.net/auth/2.0/identifier_select"
  };
  for (const [key, value] of Object.entries(params)) steamLoginUrl.searchParams.set(key, value);
  return Response.redirect(steamLoginUrl.toString(), 302);
};