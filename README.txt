KINGTEAM Netlify yayini

GitHub deposu: https://github.com/alperenyn20-pixel/ingteam-rust-site
Discord daveti: https://discord.gg/nvjyV834Zg
YouTube: https://www.youtube.com/@KingTeamYT_

Steam girisi icin Netlify'de:
- GitHub deposunu mevcut siteye baglayin.
- main dalini secin.
- netlify.toml build publish "." ve functions directory "netlify/functions" ayarlarini yapar.
- Environment variables bolumune KINGTEAM_SESSION_SECRET adiyla uzun, rastgele ve gizli bir deger ekleyin.
- Bu degiskeni ekledikten sonra production deploy yapin.

Fonksiyon yolları:
- /.netlify/functions/steam-login
- /.netlify/functions/steam-callback
- /.netlify/functions/me

Not: Steam girisi canli ortamda deploy edilip test edilmelidir. VIP odeme sistemi, odeme webhook dogrulamasi, Rust RCON otomatik VIP verme ve YouTube Data API video cekimi henuz kurulmus degildir. Sunucu IP'si, oyuncu sayilari, wipe tarihleri, VIP fiyatlari ve istatistikler demo verileridir.
