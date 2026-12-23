
export default async () => {
  return new Response(null, {
    status: 302,
    headers: {
      "Location": "/",
      "Set-Cookie": "kingteam_session=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0"
    }
  });
};
