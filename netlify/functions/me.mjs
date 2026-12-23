
import crypto from "node:crypto";

const cookieName = "kingteam_session";

function safeEqual(a, b) {
  const aa = Buffer.from(a);
  const bb = Buffer.from(b);
  return aa.length === bb.length && crypto.timingSafeEqual(aa, bb);
}

export default async (request) => {
  const secret = Netlify.env.get("KINGTEAM_SESSION_SECRET");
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

    return Response.json({
      authenticated: true,
      steamLinked: true,
      steamId: data.steamId,
      name: data.name || "Steam Kullanıcısı",
      avatar: data.avatar || ""
    });
  } catch {
    return Response.json(failed);
  }
};
