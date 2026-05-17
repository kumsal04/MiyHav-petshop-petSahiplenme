// Favori ilanları localStorage'dan yönetmek için fonksiyonlar
function favoriyeEkleById(id) {
  let favoriler = JSON.parse(localStorage.getItem("favoriIlanlar")) || [];

  // İlanların tümünü alıyoruz ki id ile favoriye ekle/kaldır yapabilelim
  // Burada ilan objesini bulman lazım. Örnek olması için favoriler içinde arıyoruz,
  // Senin yapına göre bunu güncelle (örn. ilanlar global veya ajax ile yüklü olabilir)
  // Şimdilik id bazlı toggle yapacağız, ilan objesini bulma kısmını kendi yapına göre düzenle

  // Favorilerde id varsa çıkar, yoksa ekle
  const index = favoriler.findIndex(fav => fav.id == id);

  if (index === -1) {
    // Burada gerçek ilan objesini bulman lazım. Örnek placeholder:
    const ilanObjesi = ilanlariGetirGlobal().find(i => i.id == id);
    if (!ilanObjesi) {
      alert("İlan bulunamadı!");
      return;
    }
    favoriler.push(ilanObjesi);
  } else {
    favoriler.splice(index, 1);
  }

  localStorage.setItem("favoriIlanlar", JSON.stringify(favoriler));
  favoriListele();
}

// Favori listeyi sayfaya bas
function favoriListele() {
  const favoriDiv = document.getElementById("favoriIlanlar");
  const favoriler = JSON.parse(localStorage.getItem("favoriIlanlar")) || [];

  // Profildeki favori sayısını güncelle
  const favoriSayisiEl = document.querySelector(".profile-card p i.bi-heart-fill")?.parentElement;
  if (favoriSayisiEl) {
    favoriSayisiEl.innerHTML = `<i class="bi bi-heart-fill me-1 text-danger"></i> ${favoriler.length} Favori`;
  }

  if (favoriler.length === 0) {
    favoriDiv.innerHTML = "<p class='text-muted'>Henüz favori ilanınız yok.</p>";
    return;
  }

  let html = '<div class="row">';
  favoriler.forEach(i => {
    html += `
      <div class="col-md-4 mb-4">
        <div class="card h-100 shadow-lg border-0">
          <div class="position-relative">
            <img src="${i.gorsel}" class="card-img-top rounded-top p-2" style="height: 250px; object-fit: cover;" alt="${i.isim}">
            <button class="btn position-absolute top-0 end-0 m-2 p-0 bg-transparent border-0 favorite-btn" data-id="${i.id}" title="Favorilerden çıkar">
              <i class="fa-solid fa-heart fs-4 text-danger"></i>
            </button>
          </div>
          <div class="card-body">
            <h5 class="card-title fw-bold text-center">${i.isim}</h5>
            <div class="d-flex justify-content-around mb-2 border-top">
              <span class="text-primary"><i class="fas fa-paw me-1"></i> ${i.tur}</span>
              <span class="text-success"><i class="fas fa-venus-mars me-1"></i> ${i.cinsiyet}</span>
              <span class="text-warning"><i class="fas fa-hourglass-half me-1"></i> ${i.yas}</span>
            </div>
            <p class="text-muted text-center mb-3">
              <i class="fa-solid fa-location-dot"></i> ${i.sehir}
            </p>
            <div class="d-grid">
              <button class="btn bg-danger-subtle btn-sm btn-iletisim">
                <i class="fa-solid fa-comments"></i> İletişime Geç
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  });
  html += '</div>';

  favoriDiv.innerHTML = html;
}

// Örnek ilan verilerini global olarak tutan fonksiyon (senin yapına göre düzenle!)
function ilanlariGetirGlobal() {
  // Burada gerçek ilan listesini döndür
  // Örnek sabit liste:
  return [
    { id: 1, isim: "Minnoş", gorsel: "img/cat1.jpg", tur: "Kedi", cinsiyet: "Dişi", yas: "2 Yaş", sehir: "İzmir" },
    { id: 2, isim: "Karabaş", gorsel: "img/dog1.jpg", tur: "Köpek", cinsiyet: "Erkek", yas: "1 Yaş", sehir: "Ankara" },
    // ... diğer ilanlar
  ];
}

// Kullanıcı adını göster
function kullaniciBilgisiGoster() {
  const kullaniciStr = localStorage.getItem("girisYapanKullanici");
  const kullanici = kullaniciStr ? JSON.parse(kullaniciStr) : null;
  const emailElement = document.querySelector(".profile-card p.email");
if (emailElement) emailElement.textContent = kullanici.email || "";

  if (kullanici && kullanici.adsoyad) {
    const isimElement = document.querySelector(".profile-card h5.fw-bold");
    if (isimElement) isimElement.textContent = kullanici.adsoyad;
  } else {
    alert("Lütfen giriş yapınız.");
    window.location.href = "login.html";
  }
}

// Hesabım linkini aktif/pasif yap
function hesapLinkKontrol() {
  const kullanici = localStorage.getItem("girisYapanKullanici");

  const hesabimLink = document.querySelector('a[href="account.html"]');
  const girisLink = document.querySelector('a[href="login.html"]');
  const cikisBtn = document.querySelector('.btn-outline-danger');

  if (!kullanici) {
    if (hesabimLink) {
      hesabimLink.classList.add("disabled");
      hesabimLink.style.pointerEvents = "none";
      hesabimLink.title = "Lütfen giriş yapınız.";
    }
  } else {
    if (girisLink) girisLink.style.display = "none";
    if (hesabimLink) {
      hesabimLink.classList.remove("disabled");
      hesabimLink.style.pointerEvents = "auto";
      hesabimLink.title = "";
    }
  }

  if (cikisBtn) {
    cikisBtn.addEventListener("click", (e) => {
      e.preventDefault();
      localStorage.removeItem("girisYapanKullanici");
      window.location.href = "login.html";
    });
  }
}

// Favori butonları için event delegation ile tıklama yönetimi
document.addEventListener("click", (e) => {
  if (e.target.closest(".favorite-btn")) {
    const id = e.target.closest(".favorite-btn").dataset.id;
    favoriyeEkleById(id);
  }
});

// Sayfa yüklenince çalışacaklar
document.addEventListener("DOMContentLoaded", () => {
  kullaniciBilgisiGoster();
  hesapLinkKontrol();
  favoriListele();
});
