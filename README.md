# KULE

[Oyunu aç](https://srnahmet.github.io/kule/) · [Botlarla demo masası](https://srnahmet.github.io/kule/?demo=1)

Ankara'da 2–10 kişiyle oynanan bilgi yarışması. Masa kurup bağlantıyı paylaşabilir veya demo masasında botlarla oynayabilirsin.

## Yayın

Bu depo React arayüzünü içerir. Node 24 ile `npm ci` ve `npm run build` çalıştırılır.
GitHub Pages kaynağı GitHub Actions olarak ayarlanır. KULE_API_ORIGIN depo değişkeni
https://kule-ankara.srnahmet.chatgpt.site adresidir. Sonuna eğik çizgi eklenmez.

main dalına gönderim veya elle başlatılan iş akışı derlemeden sonra gerçek ve demo masası servislerini sınar.
Kontroller geçerse dist klasörünü Pages'e yayınlar. Pull request'lerde yalnızca derleme yapılır.
Oyun sunucusu, D1 veritabanı ve soru bankası ayrı bir Sites projesinde yönetilir.
Sunucu değişiklikleri ayrıca yayınlanır. Yerel geliştirmede /api istekleri için kendi oyun servisin gerekir.
