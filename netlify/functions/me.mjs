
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

  const raw = cookies.split(";")
    .map(x => x.trim())
    .find(x => x.startsWith(cookieName + "="))
    ?.slice(cookieName.length + 1);

  const failed = {
    authenticated: false,
    steamLinked: false
  };

  if (!secret || !raw) return Response.json(failed);

  const parts = raw.split(".");
  if (parts.length !== 2) return Response.json(failed);

  const [payload, signature] = parts;

  const expected = crypto.createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");

  if (!safeEqual(signature, expected)) {
    return Response.json(failed);
  }

  try {
    const data = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    );

    if (!data.steamId || !data.exp || Date.now() > data.exp) {
      return Response.json(failed);
    }

    if (!apiKey) {
      return Response.json({
        authenticated: true,
        steamLinked: true,
        steamId: data.steamId,
        name: "Steam Kullanıcısı",
        avatar: ""
      });
    }

    const steamUrl = new URL(
      "https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v2/"
    );

    steamUrl.searchParams.set("key", apiKey);
    steamUrl.searchParams.set("steamids", data.steamId);

    const steamResponse = await fetch(steamUrl);

    if (!steamResponse.ok) {
      throw new Error("Steam API hatası");
    }

    const steamData = await steamResponse.json();
    const player = steamData.response?.players?.[0];

    return Response.json({
      authenticated: true,
      steamLinked: true,
      steamId: data.steamId,
      name: player?.personaname || "Steam Kullanıcısı",
      avatar: player?.avatarfull || ""
    });

  } catch (error) {
    console.error("Steam profil hatası:", error);

    return Response.json({
      authenticated: true,
      steamLinked: true,
      steamId: data.steamId || "",
      name: "Steam Kullanıcısı",
      avatar: "",
      profileError: String(error.message || error)
    });
  }
};

