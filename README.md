# 🎮 Oyun Kütüphanem

Oynamak istediğin, şu an oynadığın ve bitirdiğin oyunları **kanban panosu** üzerinde takip etmeni sağlayan bir web uygulaması. Oyunları Steam verileriyle (kapak görseli, tür, Metacritic puanı) keşfedebilir; kendi puanını, oynama süreni, görüşlerini ve notlarını ekleyebilirsin. Tüm veriler tarayıcıda **LocalStorage** ile saklanır.

**🔗 Canlı demo:** https://oyun-kutuphanemiz.netlify.app/

![Oyun Kütüphanem ekran görüntüsü](docs/ekran-goruntusu.png)

![Keşfet sayfası](docs/kesfet.png)

![Oyun detay penceresi](docs/oyun-detay.png)

---

## ✨ Özellikler

| Özellik | Açıklama |
| --- | --- |
| **Kanban panosu** | Oyunlar *Oynanacak → Oynanıyor → Bitti* sütunlarında. Kartlar **sürükle-bırak** ile ya da ok butonlarıyla taşınabilir. |
| **Keşfet** | Steam'deki popüler ve en yüksek puanlı oyunlar canlı olarak çekilir. Kartlarda oyunun türleri gösterilir; tek tıkla kütüphaneye eklenir. |
| **Oyun detayları** | Keşfet'te bir oyuna tıklayınca geliştirici, çıkış tarihi, Steam değerlendirmesi, türler, öne çıkan özellikler (tek/çok oyunculu, kontrolcü desteği vb.) ve Steam'deki güncel fiyatın yer aldığı detay penceresi açılır. |
| **Akıllı oyun ekleme** | Oyun adıyla arama yapılır ve oyun listeden seçilir; kapak görseli ve tür bilgisi Steam'den otomatik gelir. Yanlış veya uydurma kayıt olmaması için ad elle yazılamaz, Keşfet'ten eklenen ve düzenlenen oyunların adı kilitlidir. |
| **Tam CRUD** | Oyun ekleme, listeleme, düzenleme (durum, platform, puan, süre, görüş, notlar) ve onaylı silme. |
| **İstatistikler** | Toplam oyun, oynanan, bitirilen, toplam oynama süresi, ortalama puan ve tamamlama oranı. |
| **Arama, filtre, sıralama** | Kütüphanede isim, görüş ve not araması, platform & oyun türü filtresi ve 4 farklı sıralama seçeneği |
| **Kalıcı veri** | Kütüphane ve API'den çekilen liste LocalStorage'a kaydedilir; sayfa yenilense de veriler kaybolmaz. İnternet yoksa son kaydedilen liste gösterilir. |
| **Form doğrulama** | Zorunlu alan, karakter sınırı ve aynı oyunun iki kez eklenmesini engelleyen kontroller. |
| **Duyarlı tasarım** | Masaüstü, tablet ve mobilde düzgün görünen koyu "gaming" teması. |


## 🚀 Kurulum

Bilgisayarınızda [Node.js](https://nodejs.org/) (LTS sürümü) kurulu olmalıdır.

```bash
# 1. Depoyu klonlamak için:
git clone https://github.com/omerkaangokce/oyun-kutuphanesi.git
cd oyun-kutuphanesi

# 2. Bağımlılıkları yüklemek için:
npm install

# 3. Geliştirme sunucusunu başlatmak için:
npm run dev
```


## 🌐 Deploy (Netlify)

1. Projeyi GitHub'a public olarak yükle.
2. Netlify'da **Add new project → Import an existing project → GitHub** seçeneğiyle repoyu bağla.
3. Build komutu: `npm run build`
4. Publish dizini: `dist`
5. **Deploy** butonuna bas.

Derlenmiş hali yerelde test etmek için: `npm run build` ardından `npm run preview`


## 📁 Proje Yapısı

```
src/
├── App.jsx                  # Ana bileşen: CRUD fonksiyonları, filtreleme, sayfa yönetimi
├── constants.js             # Durumlar, platformlar, sıralama seçenekleri
├── hooks/
│   └── useLocalStorage.js   # State'i otomatik olarak LocalStorage'a yazan hook
├── services/
│   └── gameApi.js           # CheapShark ve Steam API istekleri + LocalStorage önbelleği
├── components/
│   ├── Header.jsx           # Logo, sekmeler, "Oyun Ekle" butonu
│   ├── StatsBar.jsx         # İstatistik kartları ve tamamlama çubuğu
│   ├── Toolbar.jsx          # Arama, platform ve tür filtresi, sıralama
│   ├── Board.jsx            # Kanban sütunları + sürükle-bırak
│   ├── GameCard.jsx         # Tek bir oyun kartı
│   ├── GameFormModal.jsx    # Ekleme/düzenleme formu (otomatik tamamlama, doğrulama)
│   ├── DiscoverPanel.jsx    # API'den gelen oyun listesi
│   ├── GameDetailModal.jsx  # Keşfet'teki oyunun detay penceresi
│   ├── ConfirmDialog.jsx    # Silme onayı
│   ├── Modal.jsx            # Genel pencere bileşeni
│   ├── CoverImage.jsx       # Görsel yüklenemezse yedek görsele düşen kapak
│   ├── StarRating.jsx       # 5 yıldızlı puanlama
│   ├── EmptyLibrary.jsx     # Boş kütüphane ekranı
│   ├── Toasts.jsx           # Bildirimler
│   └── Icon.jsx             # SVG ikon seti
├── index.css                # Tasarım değişkenleri ve genel stiller
└── App.css                  # Bileşen stilleri
```


## 🔄 Uygulama Akışı (CRUD)

1. **Uzak API'den veri alma:** *Keşfet* sekmesi açıldığında CheapShark API'den oyun listesi çekilir.
2. **LocalStorage'a kaydetme:** Gelen liste 6 saatliğine LocalStorage'a önbelleğe alınır.
3. **Ekranda gösterme (Read):** Oyunlar kapak, tür ve puan bilgisiyle kart olarak listelenir; karta tıklayınca detaylar açılır.
4. **Kayıt oluşturma (Create):** *Ekle* butonu veya form ile oyun kütüphaneye eklenir → LocalStorage güncellenir → pano güncellenir.
5. **Güncelleme (Update):** Kart düzenlenir veya sürüklenerek başka sütuna taşınır → LocalStorage güncellenir.
6. **Silme (Delete):** Onay penceresinden sonra kayıt listeden ve LocalStorage'tan silinir.


## 🛠️ Kullanılan Teknolojiler

- **[React 19](https://react.dev/)**: arayüz bileşenleri ve durum yönetimi (hook'lar)
- **[Vite](https://vite.dev/)**: geliştirme sunucusu ve derleme aracı
- **Saf CSS**: CSS değişkenleri, Grid/Flexbox, animasyonlar (harici CSS kütüphanesi yok)
- **LocalStorage**: verilerin tarayıcıda saklanması (`useLocalStorage` özel hook'u)
- **[CheapShark API](https://apidocs.cheapshark.com/)**: Steam oyun verileri (ücretsiz, API anahtarı gerektirmez)
- **[Steam Store API](https://store.steampowered.com/)**: oyun türü, geliştirici ve özellik verileri (Vite/Netlify proxy üzerinden)
- **Netlify**: canlı yayınlama
- **Claude (Anthropic)**: yapay zeka asistanı


### Veri modeli

```js
{
  id: "uuid",
  title: "Elden Ring",
  platform: "pc",            // pc | ps5 | ps4 | xbox | switch | mobile
  status: "playing",         // backlog | playing | done
  notes: "Son boss'tan önce kaldım",
  genres: ["Aksiyon", "RPG"],
  rating: 5,                 // 0-5
  hours: 87.5,
  note: "Açık dünyası çok iyi, zorluğu yerinde",
  cover: "https://...header.jpg",
  steamAppID: "1245620",
  addedAt: "2026-11-28T10:00:00.000Z",
  updatedAt: "2026-11-28T12:30:00.000Z",
  finishedAt: null
}
```


## 📝 API Endpoint

[CheapShark API](https://apidocs.cheapshark.com/) kullanılmaktadır (ücretsiz, API anahtarı gerektirmez):

* GET: `https://www.cheapshark.com/api/1.0/deals?storeID=1&onSale=1&sortBy=Deal%20Rating&pageSize=30` → Keşfet › Popüler Fırsatlar
* GET: `https://www.cheapshark.com/api/1.0/deals?storeID=1&sortBy=Metacritic&pageSize=30` → Keşfet › En Yüksek Puanlılar
* GET: `https://www.cheapshark.com/api/1.0/games?title={oyun-adı}&limit=8` → Oyun ekleme formundaki otomatik tamamlama

Kapak görselleri Steam'den alınır: `https://cdn.cloudflare.steamstatic.com/steam/apps/{steamAppID}/header.jpg`

Oyun türleri Steam'den alınır: `https://store.steampowered.com/api/appdetails?appids={steamAppID}&l=turkish&filters=genres`

Oyun detayları (geliştirici, çıkış tarihi, özellikler) Steam'den alınır: `https://store.steampowered.com/api/appdetails?appids={steamAppID}&l=turkish&filters=basic,genres,categories,developers,release_date`

Steam, tarayıcıdan doğrudan isteğe izin vermediği (CORS) için Steam istekleri `/api/steam/...` adresine gönderilir; geliştirmede Vite (`vite.config.js`), yayında Netlify (`netlify.toml`) bu istekleri Steam'e iletir.

Keşfet listesi LocalStorage'a 6 saatliğine, oyun türleri ise kalıcı olarak önbelleğe alınır; bu sürede tekrar API isteği atılmaz, internet bağlantısı yoksa son kaydedilen liste gösterilir. Liste site açılır açılmaz arka planda hazırlanır; sunucu 20 saniyede yanıt vermezse "Tekrar dene" seçeneği sunulur.

## 🤖 Yapay Zekanın Kullanımı

Bu projede yapay zeka asistanı olarak **Claude** kullanıldı. Proje fikri, gereksinimler, tasarım kararları, test ve yayın süreci bana ait; kod yazımında ve hata ayıklamada yapay zekadan destek aldım.

| Aşama | Benim yaptıklarım | Yapay zekanın katkısı |
| --- | --- | --- |
| **Planlama** | Proje için ilgi alanıma uygun oyun kütüphanesi fikrini seçtim; ekranlara ve özelliklere karar verdim. | Fikir seçenekleri sundu; ekranların (Kütüphanem, Keşfet, ekleme formu) ve veri modelinin taslağını birlikte çıkardık. |
| **API seçimi** | Önerilen API'ler arasından ücretsiz ve anahtarsız olan CheapShark'ı tercih ettim. | CORS destekli API'leri araştırdı. |
| **Kod geliştirme** | Gereksinimleri belirledim, üretilen kodu inceleyip tarayıcıda denedim ve değişiklik istedim. | Bileşenlerin (kanban panosu, form, keşfet paneli vb.) kodunu üretti. |
| **Tasarım kararları** | İlk sürümü inceleyip şu değişikliklere karar verdim: tür bilgisinin kullanıcı tarafından değil Steam'den otomatik ve değiştirilemez şekilde gelmesi, ayrı bir notlar alanı, üst menü düzeninin değişmesi, kapak görselinin silinememesi, Keşfet sayfasındaki teknik ifadelerin kaldırılması, form yerleşiminin dengelenmesi, satış yapılmadığı için Keşfet kartlarında fiyat yerine tür gösterilmesi ve fiyatın oyun detay penceresine taşınması, bazı oyunlarda İngilizce gelen açıklamanın tutarlılık için kaldırılması, oyun adının elle yazılamaması ve sadece listeden seçilebilmesi. | Kararları koda döktü, stil ve yerleşim önerileri sundu. |
| **Hata ayıklama** | Hataları ve uyarıları tespit edip düzeltilmesini istedim. | Linter'ın `set-state-in-effect` uyarılarını, otomatik tamamlamada takılı kalan yükleniyor animasyonunu ve tür önbelleğindeki eş zamanlı yazma hatasını düzeltti; CheapShark'ın yavaş yanıt verdiği durumlar için arka planda yükleme ve zaman aşımı ekledi. |
| **Test** | Ekleme, düzenleme, taşıma, silme ve sayfa yenilendikten sonra verinin korunmasını tarayıcıda test ettim. | Otomatik tarayıcı testleriyle aynı senaryoları doğruladı. |

**Kullandığım istemlerden örnekler:**

- *"CRUD işlemleri yapılabilen, uzak bir API'den liste çekip LocalStorage'a kaydeden bir proje fikri öner. Oyunlarla ilgili olursa daha iyi olur."*
- *"React ve LocalStorage ile 'Oynanacak', 'Oynanıyor', 'Bitti' sütunlu bir oyun kütüphanesi kanbanı yap. Kartlarda kapak görseli, platform, puan ve oynama süresi olsun, kartlar sürükle-bırak ile taşınabilsin."*
- *"Oyun adı yazılırken API'den öneri getiren bir otomatik tamamlama alanı yaz; her tuşta değil, yazmayı bırakınca istek atsın."*
- *"Oyun türünü kullanıcı seçmesin, Steam'den otomatik gelsin ve değiştirilemesin. Görüşler alanının yanına, isteyenin not alabileceği ayrı bir notlar alanı ekle."*
- *"Oyun ekleme formunda türün altında boşluk kalıyor, tasarımı profesyonel olacak şekilde düzenle."*
- *"Satış yapmadığımız için Keşfet kartlarında fiyat yerine oyunun türü yazsın. Fiyatı, oyuna tıklayınca açılan bir detay penceresinde göster; düzen ve görsellik bozulmasın."*

