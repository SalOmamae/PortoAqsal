// ===== 1. Menu atas berubah warna saat discroll =====
var nav = document.getElementById("nav");
var keAtas = document.getElementById("ke-atas");

window.addEventListener("scroll", function () {
  nav.classList.toggle("scroll", window.scrollY > 50);
  keAtas.classList.toggle("tampil", window.scrollY > 400);
  tandaiMenuAktif();
});

keAtas.addEventListener("click", function () {
  window.scrollTo({ top: 0 });
});

// Menu HP (tombol garis tiga)
var navMenu = document.getElementById("nav-menu");
document.getElementById("nav-toggle").addEventListener("click", function () {
  navMenu.classList.toggle("buka");
});
navMenu.querySelectorAll("a").forEach(function (a) {
  a.addEventListener("click", function () { navMenu.classList.remove("buka"); });
});

// Tandai menu sesuai section yang lagi dilihat
function tandaiMenuAktif() {
  var posisi = window.scrollY + 120;
  document.querySelectorAll("section").forEach(function (s) {
    var link = document.querySelector('.nav-menu a[href="#' + s.id + '"]');
    if (!link) return;
    var didalam = posisi >= s.offsetTop && posisi < s.offsetTop + s.offsetHeight;
    link.classList.toggle("aktif", didalam);
  });
}

// ===== 2. Efek teks mengetik di hero =====
var kata = ["| FSD & BRD", "| Mobile Banking", "| Requirement Analysis", "| SIT & UAT Support"];
var iKata = 0, iHuruf = 0, hapus = false;
var elKetik = document.getElementById("ketik");

function ketik() {
  var sekarang = kata[iKata];
  elKetik.textContent = sekarang.substring(0, iHuruf);

  if (!hapus && iHuruf < sekarang.length) {
    iHuruf++;
    setTimeout(ketik, 90);
  } else if (!hapus) {
    hapus = true;
    setTimeout(ketik, 1500);
  } else if (iHuruf > 0) {
    iHuruf--;
    setTimeout(ketik, 40);
  } else {
    hapus = false;
    iKata = (iKata + 1) % kata.length;
    setTimeout(ketik, 300);
  }
}
ketik();

// ===== 3. Angka berjalan (counter) =====
document.querySelectorAll(".angka b").forEach(function (el) {
  var target = Number(el.getAttribute("data-target"));
  var n = 0;
  var jalan = setInterval(function () {
    n++;
    el.textContent = n;
    if (n >= target) clearInterval(jalan);
  }, 300);
});

// ===== 4. Elemen muncul pelan saat discroll =====
var pengamat = new IntersectionObserver(function (daftar) {
  daftar.forEach(function (d) {
    if (d.isIntersecting) {
      d.target.classList.add("tampil");
      // isi skill bar sesuai persen
      d.target.querySelectorAll(".bar i").forEach(function (i) {
        i.style.width = i.getAttribute("data-isi") + "%";
      });
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll(".muncul").forEach(function (el) { pengamat.observe(el); });

// ===== 5. Tab contoh kerja BA =====
document.querySelectorAll(".tab").forEach(function (tab) {
  tab.addEventListener("click", function () {
    document.querySelectorAll(".tab").forEach(function (t) { t.classList.remove("aktif"); });
    document.querySelectorAll(".tab-isi").forEach(function (t) { t.classList.remove("aktif"); });
    tab.classList.add("aktif");
    document.getElementById("tab-" + tab.getAttribute("data-tab")).classList.add("aktif");
  });
});

// ===== 6. Popup detail proyek =====
var detailProyek = {
  mb: {
    judul: "Mobile Banking & Back Office",
    waktu: "2024 – Sekarang",
    isi: "Analisis bisnis untuk pengembangan Mobile Banking dan konfigurasi portal Back Office. Satu-satunya Business Analyst untuk kedua aplikasi.",
    poin: [
      "Menangani beberapa fitur besar secara paralel dan mandiri",
      "Integrasi keamanan dan autentikasi transaksi",
      "Integrasi pihak ketiga melalui middleware",
      "Fitur pengelolaan nasabah di Back Office"
    ]
  },
  ibb: {
    judul: "Internet Banking Business",
    waktu: "2024",
    isi: "Internet banking untuk nasabah korporat, seperti payroll.",
    poin: [
      "Autentikasi berbasis token",
      "Approval bertingkat oleh beberapa approver"
    ]
  },
  soa: {
    judul: "SOA Middleware",
    waktu: "2023 – 2024",
    isi: "Middleware yang menghubungkan channel bank dengan core banking dan sistem pihak ketiga.",
    poin: [
      "Menyusun spesifikasi API berdasarkan dokumen teknis pihak ketiga",
      "Menyusun FSD dan TSD untuk setiap integrasi"
    ]
  }
};

var popup = document.getElementById("popup");

document.querySelectorAll(".kartu.proyek").forEach(function (kartu) {
  kartu.addEventListener("click", function () {
    var d = detailProyek[kartu.getAttribute("data-proyek")];
    var poin = d.poin.map(function (p) { return "<li>" + p + "</li>"; }).join("");
    document.getElementById("popup-isi").innerHTML =
      '<span class="label">' + d.waktu + "</span>" +
      "<h4 style='margin-top:12px'>" + d.judul + "</h4>" +
      "<p>" + d.isi + "</p><ul>" + poin + "</ul>";
    popup.classList.add("tampil");
  });
});

document.getElementById("popup-tutup").addEventListener("click", function () {
  popup.classList.remove("tampil");
});
popup.addEventListener("click", function (e) {
  if (e.target === popup) popup.classList.remove("tampil");
});
