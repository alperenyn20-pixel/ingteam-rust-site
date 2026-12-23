import crypto from "node:crypto";

const cookieName = "kingteam_session";
function sign(value, secret) {
  return crypto.createHmac("sha256", secret).update(value).digest("base64url");
}
export default async (request) => {
  const url = new URL(request.url);
  const secret = Netlify.env.get("KINGTEAM_SESSION_SECRET");
  if (!secret) return new Response("Steam oturum anahtarı ayarlanmamış.", { status: 500 });
  const params = url.searchParams;
  if (params.get("openid.mode") !== "id_res") return new Response("Steam girişi doğrulanamadı.", { status: 400 });
  const claimedId = params.get("openid.claimed_id") || "";
  const match = claimedId.match(/^https:\/\/steamcommunity\.com\/openid\/id\/(\d{17})$/);
  if (!match) return new Response("Geçersiz Steam kimliği.", { status: 400 });
  const check = new URLSearchParams();
  for (const [key, value] of params.entries()) if (key.startsWith("openid.")) check.append(key, value);
  check.set("openid.mode", "check_authentication");
  const verify = await fetch("https://steamcommunity.com/openid/login", {
    method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: check.toString()
  });
  const body = await verify.text();
  if (!verify.ok || !/is_valid:true/i.test(body)) return new Response("Steam doğrulaması başarısız.", { status: 401 });
  const steamId = match[1];
  const payload = Buffer.from(JSON.stringify({ steamId, exp: Date.now() + 7*24*60*60*1000 })).toString("base64url");
  const token = payload + "." + sign(payload, secret);
  const returnTo = params.get("return") || "/";
  const safeReturn = returnTo.startsWith("/") && !returnTo.startsWith("//") ? returnTo : "/";
  return new Response(null, { status: 302, headers: {
    "location": new URL(safeReturn, url.origin).toString(),
    "set-cookie": `${cookieName}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=604800`
  }});
};