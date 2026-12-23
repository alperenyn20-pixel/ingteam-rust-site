
import crypto from "node:crypto";

const cookieName = "kingteam_session";

function safeEqual(a, b) {
  const aa = Buffer.from(a);
  const bb = Buffer.from(b);

  return aa.length === bb.length &&
    crypto.timingSafeEqual(aa, bb);
}

export default async (request) => {
  const secret = Netlify.env.get("KINGTEAM_SESSION_SECRET");
  const apiKey = Netlify.env.get("STEAM_API_KEY");
  const cookies = request.headers.get("cookie") || "";

  const failed = {
    authenticated: false,
    steamLinked: false
  };

  if (!secret) {
    return Response.json({
      ...failed,
      error: "KINGTEAM_SESSION_SECRET eksik."
    });
  }

  const raw = cookies
    .split(";")
    .map(x => x.trim())
    .find(x => x.startsWith(cookieName + "="))
    ?.slice(cookieName.length + 1);

  if (!raw) return Response.json(failed);

  const parts = raw.split(".");

  if (parts.length !== 2) return Response.json(failed);

  const [payload, signature] = parts;

  const expected = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");

  if (!safeEqual(signature, expected)) {
    return Response.json(failed);
  }

  let data;

  try {
    data = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    );
  } catch {
    return Response.json(failed);
  }

  if (
    !data.steamId ||
    !/^\d{17}$/.test(String(data.steamId)) ||
    !data.exp ||
    Date.now() > data.exp
  ) {
    return Response.json(failed);
  }

  if (!apiKey) {
    return Response.json({
      authenticated: true,
      steamLinked: true,
      steamId: data.steamId,
      name: "Steam Kullanıcısı",
      avatar: "",
      profileError: "STEAM_API_KEY eksik."
    });
  }

  try {
    const steamUrl = new URL(
      "https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v2/"
    );

    steamUrl.searchParams.set("key", apiKey);
    steamUrl.searchParams.set("steamids", data.steamId);

    const response = await fetch(steamUrl);

    if (!response.ok) {
      throw new Error("Steam API HTTP " + response.status);
    }

    const steamData = await response.json();
    const player = steamData.response?.players?.[0];

    if (!player) {
      throw new Error("Steam profil bilgisi bulunamadı.");
    }

    return Response.json({
      authenticated: true,
      steamLinked: true,
      steamId: data.steamId,
      name: player.personaname || "Steam Kullanıcısı",
      avatar: player.avatarfull || ""
    });

  } catch (error) {
    console.error("Steam profil hatası:", error);

    return Response.json({
      authenticated: true,
      steamLinked: true,
      steamId: data.steamId,
      name: "Steam Kullanıcısı",
      avatar: "",
      profileError: String(error.message || error)
    });
  }
};
