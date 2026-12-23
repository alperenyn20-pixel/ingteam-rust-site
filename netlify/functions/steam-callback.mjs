
import crypto from "node:crypto";

const cookieName = "kingteam_session";

function sign(value, secret) {
  return crypto.createHmac("sha256", secret)
    .update(value).digest("base64url");
}

export default async (request) => {
  const url = new URL(request.url);
  const secret = Netlify.env.get("KINGTEAM_SESSION_SECRET");

  if (!secret) {
    return new Response("Oturum anahtarı ayarlanmamış.", { status: 500 });
  }

  const params = url.searchParams;

  if (params.get("openid.mode") !== "id_res") {
    return new Response("Steam girişi doğrulanamadı.", { status: 400 });
  }

  const claimedId = params.get("openid.claimed_id") || "";
  const match = claimedId.match(/https:\/\/steamcommunity\.com\/openid\/id\/(\d{17})$/);

  if (!match) {
    return new Response("Geçersiz Steam kimliği.", { status: 400 });
  }

  const check = new URLSearchParams();

  for (const [key, value] of params.entries()) {
    if (key.startsWith("openid.")) check.append(key, value);
  }

  check.set("openid.mode", "check_authentication");

  const verify = await fetch("https://steamcommunity.com/openid/login", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: check.toString()
  });

  const body = await verify.text();

  if (!verify.ok || !/is_valid:true/i.test(body)) {
    return new Response("Steam doğrulaması başarısız.", { status: 401 });
  }

  const steamId = match[1];
  const apiKey = Netlify.env.get("STEAM_API_KEY");

  let profile = {
    steamId,
    name: "Steam Kullanıcısı",
    avatar: ""
  };

  if (apiKey) {
    const apiUrl = new URL("https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v2/");
    apiUrl.searchParams.set("key", apiKey);
    apiUrl.searchParams.set("steamids", steamId);

    const response = await fetch(apiUrl);
    if (response.ok) {
      const data = await response.json();
      const player = data.response?.players?.[0];

      if (player) {
        profile.name = player.personaname || profile.name;
        profile.avatar = player.avatarfull || "";
      }
    }
  }

  const payload = Buffer.from(JSON.stringify({
    ...profile,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000
  })).toString("base64url");

  const token = payload + "." + sign(payload, secret);
  const returnTo = "/";

  return new Response(null, {
    status: 302,
    headers: {
      location: new URL(returnTo, url.origin).toString(),
      "set-cookie": `${cookieName}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=604800`
    }
  });
};
