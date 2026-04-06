# JokerAPI - Gelişmiş Veri Depolama ve Yönetim Sistemi

JokerAPI, modern web ve mobil uygulamalarınız için hızlı, güvenilir ve esnek bir veri depolama çözümüdür. Bu kılavuz, sistemin tüm özelliklerini ve API uç noktalarını nasıl kullanacağınızı detaylı bir şekilde açıklar.

---

## 🚀 Hızlı Başlangıç

### 1. Kimlik Doğrulama
Tüm API istekleri, HTTP başlığında (header) bir API anahtarı gerektirir.
**Header:** `x-api-key: SİZİN_ANAHTARINIZ`

### 2. İlk Verinizi Kaydedin (Store)
Herhangi bir metin, JSON veya Base64 formatında görsel/video verisini saklayabilirsiniz.

**Endpoint:** `POST /api/v1/store`
**Gövde (JSON):**
```json
{
  "type": "text",
  "name": "notlarim",
  "content": "Bugün yapılacaklar listesi..."
}
```

---

## 🛠 API Uç Noktaları (Endpoints)

### 📤 Veri Saklama (POST `/api/v1/store`)
Yeni bir veri girişi oluşturur.
- `type`: Veri tipi (`text`, `image`, `video`, `file`, `json`).
- `name`: Veriye verilecek isim (arama yaparken kullanılır).
- `content`: Saklanacak içerik (Metin veya Base64).

### 📥 Verileri Listeleme (GET `/api/v1/entries`)
Sakladığınız tüm verileri bir dizi olarak döndürür.

### 🗑 Veri Silme (DELETE `/api/v1/entries/:id`)
Belirtilen ID'ye sahip veriyi kalıcı olarak siler.

### 📊 İstatistikler (GET `/api/v1/stats`)
Sistem kullanım verilerini (toplam giriş, depolama alanı, loglar) döndürür.

### 🎙 Metin Okuma - TTS (POST `/api/v1/tts`)
Yapay zeka kullanarak metni sese dönüştürür.
**Gövde:**
```json
{
  "text": "Merhaba, JokerAPI'ye hoş geldiniz!",
  "voice": "Kore" 
}
```
*Desteklenen Sesler: Kore, Puck, Charon, Fenrir, Zephyr.*

---

## 💡 Kullanım Senaryoları

### 💬 Senaryo 1: Sohbet Uygulaması (Chat App)
Bir sohbet odasındaki mesajları saklamak için:
1. Her mesajı `type: "chat"` ve `name: "oda_id"` ile `store` edin.
2. Mesajları çekmek için `entries` uç noktasını kullanın ve `name` alanına göre filtreleyin.

### 🖼 Senaryo 2: Görsel/Video Depolama
Dosyalarınızı Base64 formatına çevirerek `content` alanına gönderin. JokerAPI paneli bu verileri otomatik olarak tanır ve önizleme sunar.

### 🤖 Senaryo 3: Yapay Zeka Destekli Seslendirme
Uygulamanızdaki bildirimleri veya metinleri seslendirmek için `/tts` uç noktasını kullanın. Gelen Base64 ses verisini doğrudan HTML5 Audio nesnesi ile oynatabilirsiniz.

---

## 💻 Yazılım Geliştirme Örnekleri (SDK)

### JavaScript (Fetch API)
```javascript
const response = await fetch('https://jokerapi.app/api/v1/store', {
  method: 'POST',
  headers: {
    'x-api-key': 'JK_ANAHTARINIZ',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    type: 'text',
    name: 'test_data',
    content: 'Merhaba Dünya!'
  })
});
const result = await response.json();
console.log(result);
```

### Python (Requests)
```python
import requests

url = "https://jokerapi.app/api/v1/store"
headers = {
    "x-api-key": "JK_ANAHTARINIZ",
    "Content-Type": "application/json"
}
data = {
    "type": "text",
    "name": "test_data",
    "content": "Merhaba Dünya!"
}

response = requests.post(url, json=data, headers=headers)
print(response.json())
```

---

## 🛡 Güvenlik ve Limitler
- **Rate Limit:** Ücretsiz plan için dakikada 60 istek.
- **Dosya Boyutu:** İstek başına maksimum 50MB (Base64 dahil).
- **Güvenlik:** API anahtarlarınızı asla frontend kodunda (JS dosyaları vb.) açıkça paylaşmayın. Sunucu taraflı (backend) entegrasyon önerilir.

---

## 👑 Yönetici Paneli (Admin)
Yönetici girişi yaptıktan sonra:
- Tüm kullanıcıları listeleyebilir, silebilir veya yetkilerini (Admin/User) değiştirebilirsiniz.
- Kullanıcıların planlarını (Premium/Enterprise) güncelleyebilirsiniz.
- Sistem loglarını anlık olarak takip edebilir ve temizleyebilirsiniz.

---
*JokerAPI ile projelerinizi bir üst seviyeye taşıyın!*
