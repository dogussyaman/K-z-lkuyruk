# Next.js + Phaser geçişi — Aşama 1

## Kararlar
- Next.js App Router + React + TypeScript + Tailwind CSS.
- Phaser 3 (Arcade Physics) yalnızca istemci tarafında yüklenir.
- Zustand, Phaser ile React HUD arasında tek yönlü durum ve komut köprüsüdür.
- Framer Motion arayüz geçişleri, Howler.js ses efektleri için kullanılır.
- Supabase Auth ve mevcut güvenli RPC'ler korunur; üretim şemasına/migration geçmişine dokunulmaz.
- Expo, yeni Next.js + Capacitor sürümü doğrulanmadan kaldırılmaz.

## Aşama 1 kapsamı
- Next.js uygulama iskeleti ve Vercel uyumlu build.
- Kızılküre Parkuru için Phaser BootScene/GameScene.
- React tabanlı Türkçe HUD ve dokunmatik/klavye kontrolleri.
- Yerel örnek sıralama; Supabase istemcisi ve oturum temeli.
- Mevcut üç etap verisi ve fizik parametreleri kaynak kabul edilir.
- Mevcut Expo uygulaması bu aşamada korunur.

## Doğrulama
- npm test
- npm run typecheck
- npm run lint
- npm run build

## Güvenlik sınırları
- Supabase üretim veritabanında SQL veya migration çalıştırılmaz.
- service_role anahtarı istemciye eklenmez.
- Expo dosyaları yeni sürümün doğrulanmasından önce silinmez.

## Lockfile

The CI workflow resolves and commits `package-lock.json` after dependency changes so clean installs remain reproducible.
