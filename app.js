
// app.js: ilanlar.json dosyasını okur ve ilanları kart olarak sayfaya basar.
// Sayfayı Live Server ile açın. file:// ile açılan sayfada fetch çalışmaz.

const ADRES = "ilanlar.json";
const $ = (secici) => document.querySelector(secici);

const ALAN_ADI = {
  "on-yuz": "Ön yüz",
  "arka-uc": "Arka uç",
  veri: "Veri",
  sistem: "Sistem"
};

let ilanlar = [];

// Başvurulacaklar listesini Local Storage'dan oku.
let basvuracaklarim = JSON.parse(
  localStorage.getItem("basvuracaklarim") || "[]"
).map(Number);

// Dört durum tek yerden yönetilir: yukleniyor, bos, hata, veri.
function durum(tur, mesaj) {
  $("#durum").dataset.durum = tur;
  $("#durum").textContent = mesaj;
}

// Başvurulacaklar sayacını güncelle.
function sayaciGuncelle() {
  $("#liste-sayisi").textContent =
    `Başvuracaklarım: ${basvuracaklarim.length}`;
}

// Bir ilan nesnesinden bir kart (<li>) üretir.
function kart(ilan) {
  const li = document.createElement("li");
  li.className = "kart";
  li.dataset.id = ilan.id;

  const baslik = document.createElement("h3");
  baslik.textContent = ilan.pozisyon;

  const firma = document.createElement("p");
  firma.textContent = `${ilan.firma} · ${ilan.sehir}`;

  const bilgi = document.createElement("p");
  bilgi.textContent = `${ALAN_ADI[ilan.alan] ?? ilan.alan} · ` +
    `${ilan.tur === "staj" ? "Staj" : "İş"} · son başvuru ${ilan.sonBasvuru}`;

  const aciklama = document.createElement("p");
  aciklama.textContent = ilan.aciklama;

  // Başvurulacaklar listesi butonu.
  const buton = document.createElement("button");
  buton.type = "button";
  buton.className = "basvur";
  buton.dataset.id = ilan.id;

  buton.textContent = basvuracaklarim.includes(Number(ilan.id))
    ? "Listemden çıkar"
    : "Listeme ekle";

  li.append(baslik, firma, bilgi, aciklama, buton);

  return li;
}

// Verilen listeyi #ilanlar içine çizer ve durumu günceller.
function ciz(liste) {
  $("#ilanlar").replaceChildren(...liste.map(kart));

  sayaciGuncelle();

  if (liste.length === 0) {
    durum("bos", "Gösterilecek ilan yok.");
  } else {
    durum("veri", `${liste.length} ilan`);
  }
}

// İlanları alana ve arama metnine göre süzer.
function filtrele() {
  const secilenAlan = $("#alan").value;

  const aramaMetni = $("#arama").value
    .trim()
    .toLocaleLowerCase("tr");

  const sonuclar = ilanlar.filter((ilan) => {
    const alanUygun =
      secilenAlan === "" || ilan.alan === secilenAlan;

    const arananMetin =
      `${ilan.pozisyon} ${ilan.firma}`.toLocaleLowerCase("tr");

    const aramaUygun =
      arananMetin.includes(aramaMetni);

    return alanUygun && aramaUygun;
  });

  ciz(sonuclar);
}

// #ilanlar üzerinde tek olay dinleyicisi kullanılır.
$("#ilanlar").addEventListener("click", (event) => {
  const buton = event.target.closest("button.basvur");

  if (!buton) return;

  // dataset değeri metindir, bu yüzden sayıya çeviriyoruz.
  const id = Number(buton.dataset.id);

  const index = basvuracaklarim.indexOf(id);

  if (index === -1) {
    basvuracaklarim.push(id);
  } else {
    basvuracaklarim.splice(index, 1);
  }

  // Güncel listeyi Local Storage'a kaydet.
  localStorage.setItem(
    "basvuracaklarim",
    JSON.stringify(basvuracaklarim)
  );

  // Butonları ve sayacı yeniden güncelle.
  filtrele();
});

async function baslat() {
  durum("yukleniyor", "İlanlar yükleniyor…");

  try {
    const yanit = await fetch(ADRES);

    if (!yanit.ok) {
      throw new Error(`HTTP ${yanit.status}`);
    }

    ilanlar = await yanit.json();

    ciz(ilanlar);
  } catch (hata) {
    durum("hata", "İlanlar yüklenemedi: " + hata.message);
  }
}

// Filtre ve arama olaylarını dinle.
$("#alan").addEventListener("change", filtrele);
$("#arama").addEventListener("input", filtrele);

// Sayacı başlat ve ilanları yükle.
sayaciGuncelle();
baslat();
