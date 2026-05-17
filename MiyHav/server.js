const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// JSON klasörü ve dosya yolları
const dataDir = path.join(__dirname, "json");
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir);
}

const sepetDosyaYolu = path.join(dataDir, "sepet.json");
const siparisDosyaYolu = path.join(dataDir, "siparisler.json");
const uyeDosyaYolu = path.join(dataDir, "uye.json");
const bagisDosyaYolu = path.join(dataDir, "bagis.json");  // Yeni bağış dosyası

// Yardımcı: JSON dosyasını oku veya boş dizi döndür
function jsonDosyaOku(dosyaYolu) {
  try {
    if (!fs.existsSync(dosyaYolu)) {
      fs.writeFileSync(dosyaYolu, "[]", "utf-8");
      return [];
    }
    const veri = fs.readFileSync(dosyaYolu, "utf-8");
    return JSON.parse(veri);
  } catch (err) {
    console.error("Dosya okunamadı:", err);
    return [];
  }
}

// Yardımcı: JSON dosyasına yaz
function jsonDosyaYaz(dosyaYolu, veri) {
  try {
    fs.writeFileSync(dosyaYolu, JSON.stringify(veri, null, 2), "utf-8");
  } catch (err) {
    console.error("Dosya yazılamadı:", err);
  }
}

// --- Üye ekleme endpointi ---
app.post("/api/uyeler", (req, res) => {
  const { adsoyad, email, sifre } = req.body;
  if (!adsoyad || !email || !sifre) {
    return res.status(400).json({ message: "Tüm alanları doldurun." });
  }

  const uyeler = jsonDosyaOku(uyeDosyaYolu);

  // Aynı email varsa hata dön
  if (uyeler.find(u => u.email === email)) {
    return res.status(400).json({ message: "Bu e-posta zaten kayıtlı." });
  }

  // En yüksek id'yi bul, 0 ise 0, yeni id 1 fazlası
  const maxId = uyeler.reduce((max, u) => (u.id > max ? u.id : max), 0);
  const yeniUye = { id: maxId + 1, adsoyad, email, sifre };

  uyeler.push(yeniUye);
  jsonDosyaYaz(uyeDosyaYolu, uyeler);

  res.json({ message: "Üye kaydedildi." });
});

// Sepet endpointleri
app.get("/api/sepet", (req, res) => {
  const sepet = jsonDosyaOku(sepetDosyaYolu);
  res.json(sepet);
});

app.post("/api/sepet", (req, res) => {
  const yeniUrun = req.body;

  if (!yeniUrun || !yeniUrun.id) {
    return res.status(400).json({ message: "Geçersiz ürün verisi." });
  }

  const sepet = jsonDosyaOku(sepetDosyaYolu);

  const index = sepet.findIndex((u) => u.id === yeniUrun.id);
  const adet = yeniUrun.adet || 1;

  if (index !== -1) {
    sepet[index].adet += adet;
  } else {
    yeniUrun.adet = adet;
    sepet.push(yeniUrun);
  }

  jsonDosyaYaz(sepetDosyaYolu, sepet);

  res.json({ message: "Ürün sepete eklendi.", sepet });
});

app.delete("/api/sepet", (req, res) => {
  jsonDosyaYaz(sepetDosyaYolu, []);
  res.json({ message: "Sepet temizlendi." });
});

// Sipariş endpointleri
app.get("/api/siparisler", (req, res) => {
  const siparisler = jsonDosyaOku(siparisDosyaYolu);
  res.json(siparisler);
});

app.post("/api/siparisler", (req, res) => {
  const yeniSiparis = req.body;

  if (
    !yeniSiparis ||
    !yeniSiparis.siparisId ||
    !yeniSiparis.musteriId ||
    !Array.isArray(yeniSiparis.urunler) ||
    yeniSiparis.urunler.length === 0
  ) {
    return res.status(400).json({ message: "Geçersiz sipariş verisi." });
  }

  const siparisler = jsonDosyaOku(siparisDosyaYolu);
  siparisler.push(yeniSiparis);
  jsonDosyaYaz(siparisDosyaYolu, siparisler);

  // Sipariş sonrası sepeti temizle
  jsonDosyaYaz(sepetDosyaYolu, []);

  res.json({ message: "Sipariş kaydedildi.", siparisler });
});

// --- Yeni: Bağış endpointleri ---

// Bağışları listele
app.get("/api/bagislar", (req, res) => {
  const bagislar = jsonDosyaOku(bagisDosyaYolu);
  res.json(bagislar);
});

// Yeni bağış ekle
app.post("/api/bagislar", (req, res) => {
  const bagis = req.body;

  // Basit validasyon
  if (!bagis.tur || !bagis.miktar) {
    return res.status(400).json({ message: "Bağış türü ve miktarı gerekli." });
  }

  const bagislar = jsonDosyaOku(bagisDosyaYolu);

  // En yüksek id'yi bul
  const maxId = bagislar.reduce((max, b) => (b.id > max ? b.id : max), 0);
  bagis.id = maxId + 1;

  bagis.tarih = new Date().toISOString();

  bagislar.push(bagis);
  jsonDosyaYaz(bagisDosyaYolu, bagislar);

  res.json({ message: "Bağış kaydedildi.", bagis });
});

// Statik dosyalar için klasör
app.use(express.static(path.join(__dirname, "public")));

app.listen(PORT, () => {
  console.log(`Sunucu http://localhost:${PORT} adresinde çalışıyor.`);
});



// --- Giriş endpointi ---
app.post("/api/giris", (req, res) => {
  const { email, sifre } = req.body;
  if (!email || !sifre) {
    return res.status(400).json({ message: "Email ve şifre gerekli." });
  }

  const uyeler = jsonDosyaOku(uyeDosyaYolu);

  const uye = uyeler.find(u => u.email === email && u.sifre === sifre);
  if (!uye) {
    return res.status(401).json({ message: "Email veya şifre hatalı." });
  }

  res.json({ message: "Giriş başarılı.", uye: { id: uye.id, adsoyad: uye.adsoyad, email: uye.email } });
});
