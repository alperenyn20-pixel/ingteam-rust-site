# KINGTEAM Rust Website

KINGTEAM community website source for Netlify.

## Deploy with Netlify

1. In Netlify, open the existing KINGTEAM site.
2. Connect it to the GitHub repository `alperenyn20-pixel/ingteam-rust-site` from the site's continuous deployment settings.
3. Use branch `main`. The repository includes `netlify.toml`, which sets the publish directory to the repository root and the Functions directory to `netlify/functions`.
4. In Netlify environment variables, add:
   - Name: `KINGTEAM_SESSION_SECRET`
   - Value: a long, random secret (at least 32 bytes). Do not publish or share this value.
5. Trigger a production deploy after adding the variable.

## Steam sign-in functions

- `/.netlify/functions/steam-login` starts Steam OpenID sign-in.
- `/.netlify/functions/steam-callback` validates the OpenID response and sets a signed, HttpOnly session cookie.
- `/.netlify/functions/me` checks the session and returns the linked SteamID.

The Steam sign-in flow still needs a live deploy and an end-to-end test on the Netlify site after the environment variable is configured.

## Important demo limitations

The site currently contains placeholder Rust server information, player counts, wipe dates, VIP prices and community statistics. Replace these with verified information before public launch. VIP checkout, payment verification, YouTube Data API video automation and Rust RCON automatic VIP delivery are not implemented; the demo does not accept real payments or grant in-game VIP.
