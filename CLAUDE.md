# SubSpaceSoft web sitesi: Claude Code için proje rehberi

subspacesoft.com: SubSpaceSoft'un tanıtım sitesi, uygulama sayfaları ve **Google Play'in istediği yasal sayfalar**.
Dil **Türkçe** (yasal sayfalarda İngilizce bölüm de var). Statik site, sunucu yok.

## Komutlar
```bash
npm install        # git hook yolunu da ayarlar
npm run build      # src/ → dist/ (Tailwind derlenir, partial'lar ve {{EMAIL}}/{{DOMAIN}}/{{YEAR}} doldurulur)
npm run dev        # derle + http://localhost:5300
```
Derleme, doldurulmamış yer tutucu ya da kırık site içi bağlantı (`/…` ile başlayan href/src) bulursa başarısız olur.

## Yapı
```
src/partials/       head, header, footer: her sayfaya <!-- @head --> vb. ile girer
src/index.html      ana sayfa
src/ilk11/          İlk 11 tanıtımı · gizlilik/ (Play Console'daki gizlilik URL'si)
src/warpsprint/     WarpSprint tanıtımı · gizlilik/ · hesap-silme/ (Play'in hesap silme URL'si)
src/assets/         input.css (Tailwind + bileşen sınıfları: .feature, .shot, .legal), görseller
src/app-ads.txt     AdMob yayıncı satırı (kökte olmalı) · CNAME · robots.txt · sitemap.xml · 404.html
site.config.json    alan adı ve iletişim e-postası (tek kaynak)
```
Yeni sayfa eklenince `sitemap.xml`'e ve gerekiyorsa footer'a da ekle.

## Kurallar
- **`main`'e doğrudan commit/push yok.** dal → PR → kullanıcı merge eder. `.githooks/` bunu zorunlu kılar. PR'ı asla kendin merge etme.
- **Her merge canlı siteye gider** (`.github/workflows/pages.yml` → GitHub Pages). PR'da yalnızca derleme/doğrulama çalışır.
- **Yasal sayfalar uygulamaların gerçek davranışını anlatmalı.** Uygulamaya yeni bir SDK, veri toplama ya da servis eklenirse ilgili
  gizlilik sayfası aynı anda güncellenir ve "Son güncelleme" tarihi değişir. Play Console'daki Veri güvenliği formuyla çelişmemeli.
  Bu sayfaların adresleri Play'de kayıtlı: **taşıma ya da silme**.
- `app-ads.txt` AdMob yayıncı kimliğini içerir; değiştirme (yeni ağ eklenirse satır eklenir).
- Uygulamalar hakkında doğrulanmamış iddia (çevrimdışı senkron, kullanıcı sayısı, puan vb.) yazma; uygulamanın kodunda olanı anlat.
