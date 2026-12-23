KINGTEAM Netlify yayını

Discord daveti: https://discord.gg/nvjyV834Zg
YouTube: https://www.youtube.com/@KingTeamYT_

Steam girişini çalıştırmak için:
1. Bu klasörün tamamını Netlify'ye yükleyin (ZIP Drop ile statik ZIP yerine klasörü açıp içeriğini yüklemek veya Netlify CLI ile deploy önerilir; Functions klasörü de deploy edilmelidir).
2. Netlify Site configuration > Environment variables bölümünde KINGTEAM_SESSION_SECRET adlı değişkene uzun, rastgele bir gizli değer girin.
3. Yeniden deploy edin.
4. Steam giriş bağlantısı /.netlify/functions/steam-login üzerinden çalışır. Giriş doğrulaması Steam OpenID callback ile sunucu tarafında yapılır.
5. /api/me yerine /.netlify/functions/me uç noktası kullanılır. Ön yüz kodunda API yolu bu endpoint'e yönlendirilmelidir.

NOT: Bu paket Steam OpenID login/cookie doğrulama fonksiyonlarını içerir. VIP ödeme sağlayıcısı, ödeme webhook doğrulaması ve Rust RCON ile otomatik VIP verme henüz kurulmuş değildir. YouTube otomatik video çekimi için ayrıca YouTube Data API anahtarı ve function gerekir.
