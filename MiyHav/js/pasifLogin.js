document.addEventListener("DOMContentLoaded", () => {
  const kullanici = localStorage.getItem("girisYapanKullanici");

  const hesabimLink = document.querySelector('a[href="account.html"]');
  const girisLink = document.querySelector('a[href="login.html"]');
  const kayitLink = document.querySelector('a[href="register.html"]');

  if (!kullanici) {
    // Kullanıcı yoksa Hesabım linkini devre dışı bırak
    if (hesabimLink) {
      hesabimLink.classList.add("disabled");
      hesabimLink.style.pointerEvents = "none";
      hesabimLink.title = "Lütfen giriş yapınız.";
    }

    // Giriş Yap ve Kayıt Ol butonları görünür olsun
    if (girisLink) girisLink.style.display = "inline-block";
    if (kayitLink) kayitLink.style.display = "inline-block";
  } else {
    // Kullanıcı varsa Giriş Yap ve Kayıt Ol butonlarını gizle
    if (girisLink) girisLink.style.display = "none";
    if (kayitLink) kayitLink.style.display = "none";

    // Hesabım linkini aktif yap
    if (hesabimLink) {
      hesabimLink.classList.remove("disabled");
      hesabimLink.style.pointerEvents = "auto";
      hesabimLink.title = "";
    }
  }
});
