# GelişimBülteni

Node.js 22.12 veya üstü gerekir. Bağımlılıkları `npm ci` ile kurun.

- Gemini destekli sunucu sürümü için `GEMINI_API_KEY` değerini sunucu ortamında ayarlayın. Geliştirme için `npm run dev`, üretim için `npm run build` ve ardından `npm start` kullanın.
- Cloudflare Workers için `npx wrangler deploy` komutunu kullanın. Wrangler, `npm run build:cloudflare` komutuyla hazırlanmış `dist` dizinini yayımlar. Git tabanlı Cloudflare Pages için derleme komutu `npm run build:cloudflare`, çıktı dizini `dist` olmalıdır.
- Cloudflare sürümü veli kartı metnini öğretmenin girdiği alanlardan tarayıcıda oluşturur. Öğrenci listesi ve bülten arşivi aynı tarayıcıda saklanır ve cihazlar arasında eşitlenmez. İlk ziyaret ve çevrimdışı dosyaların hazırlanması internet bağlantısı gerektirir.

Uygulamayı yüklemek için üst menüde **Yükle** düğmesini kullanın.
