import crypto from "node:crypto";
const cookieName = "kingteam_session";
function safeEqual(a,b) {
  const aa=Buffer.from(a); const bb=Buffer.from(b);
  return aa.length===bb.length && crypto.timingSafeEqual(aa,bb);
}
export default async (request) => {
 const secret = Netlify.env.get("KINGTEAM_SESSION_SECRET");
  const cookies=request.headers.get("cookie") || "";
  const raw=cookies.split(";").map(x=>x.trim()).find(x=>x.startsWith(cookieName+"="))?.slice(cookieName.length+1);
  if (!secret || !raw) return Response.json({authenticated:false,steamLinked:false});
  const parts=raw.split(".");
  if(parts.length!==2) return Response.json({authenticated:false,steamLinked:false});
  const [payload, signature]=parts;
  const expected=crypto.createHmac("sha256",secret).update(payload).digest("base64url");
  if(!safeEqual(signature,expected)) return Response.json({authenticated:false,steamLinked:false});
  try {
    const data=JSON.parse(Buffer.from(payload,"base64url").toString("utf8"));
    if(!data.steamId || data.exp<Date.now()) return Response.json({authenticated:false,steamLinked:false});
    return Response.json({authenticated:true,steamLinked:true,steamId:data.steamId});
  } catch { return Response.json({authenticated:false,steamLinked:false}); }
};
