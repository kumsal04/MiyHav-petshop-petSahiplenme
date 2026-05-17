const sepetTablosuGovde = document.querySelector("#sepetTablosu tbody");
const toplamFiyatSpan = document.getElementById("toplamFiyat");
const btnSepetiTemizle = document.getElementById("btnSepetiTemizle");

// Sepeti sunucudan çek ve tabloyu oluştur
function sepetiYukle() {
  fetch("http://localhost:3000/api/sepet")
    .then(res => res.json())
    .then(sepet => {
      sepetTablosuGovde.innerHTML = "";

      if (sepet.length === 0) {
        sepetTablosuGovde.innerHTML = `<tr><td colspan="5">Sepetiniz boş.</td></tr>`;
        toplamFiyatSpan.innerText = "0 TL";
        return;
      }

      let toplamTutar = 0;

      sepet.forEach(urun => {
        const araToplam = urun.fiyat * urun.adet;
        toplamTutar += araToplam;

        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td class="text-start d-flex align-items-center">
            <img src="${urun.gorsel}" alt="${urun.isim}" style="width:60px; height:60px; object-fit:cover; margin-right:10px;">
            ${urun.isim}
          </td>
          <td>${urun.fiyat} TL</td>
          <td>${urun.adet}</td>
          <td>${araToplam} TL</td>
          <td><button class="btn btn-danger btn-sm btn-sil" data-id="${urun.id}">Sil</button></td>
        `;
        sepetTablosuGovde.appendChild(tr);
      });

      toplamFiyatSpan.innerText = `${toplamTutar} TL`;
    })
    .catch(err => {
      console.error("Sepet yüklenemedi:", err);
      sepetTablosuGovde.innerHTML = `<tr><td colspan="5">Sepet yüklenirken hata oluştu.</td></tr>`;
    });
}

// Ürün silme butonu dinleyicisi
sepetTablosuGovde.addEventListener("click", (e) => {
  if (e.target.classList.contains("btn-sil")) {
    const urunId = e.target.dataset.id;
    if (!urunId) return;

    if (!confirm("Bu ürünü sepetten silmek istediğinize emin misiniz?")) return;

    fetch(`http://localhost:3000/api/sepet/${urunId}`, {
      method: "DELETE",
    })
      .then(res => res.json())
      .then(() => sepetiYukle())
      .catch(err => console.error("Ürün silinemedi:", err));
  }
});

// Siparişi tamamla fonksiyonu (sayfadan çağrılıyor)
function siparisiTamamla() {
  fetch("http://localhost:3000/api/sepet")
    .then(res => res.json())
    .then(sepetUrunleri => {
      if (sepetUrunleri.length === 0) {
        alert("Sepetiniz boş. Sipariş oluşturulamaz.");
        return;
      }

      const toplamTutar = sepetUrunleri.reduce(
        (top, urun) => top + urun.fiyat * urun.adet,
        0
      );

      const siparis = {
        siparisId: Date.now(),  // backend bekliyor
        musteriId: 1,
        urunler: sepetUrunleri,
        toplamTutar,
        tarih: new Date().toISOString(),
        durum: "Hazırlanıyor",
      };

      fetch("http://localhost:3000/api/siparisler", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(siparis),
      })
        .then(res => {
          if (!res.ok) throw new Error("Sipariş kaydedilemedi");
          return res.json();
        })
        .then(() => {
          alert("Siparişiniz başarıyla oluşturuldu!");
          sepetiYukle();
        })
        .catch((err) =>
          alert("Sipariş oluşturulurken hata oluştu: " + err.message)
        );
    });
}

window.siparisiTamamla = siparisiTamamla;

// Sayfa yüklendiğinde sepeti göster
document.addEventListener("DOMContentLoaded", sepetiYukle);

//sepet temizleme

document.getElementById("btnSepetiTemizle").addEventListener("click", () => {
  if (!confirm("Sepeti temizlemek istediğinize emin misiniz?")) return;

  fetch("http://localhost:3000/api/sepet", { method: "DELETE" })
    .then(res => res.json())
    .then(data => {
      // Sepet tablosunu boşalt
      const tbody = document.querySelector("#sepetTablosu tbody");
      tbody.innerHTML = "";

      // Toplam fiyatı sıfırla
      document.getElementById("toplamFiyat").textContent = "0 TL";

      alert(data.message || "Sepet temizlendi.");

      // Eğer localStorage'da da sepet varsa temizle
      localStorage.removeItem("sepet");
    })
    .catch(err => {
      console.error("Sepet temizleme hatası:", err);
      alert("Sepet temizlenirken hata oluştu.");
    });
});

