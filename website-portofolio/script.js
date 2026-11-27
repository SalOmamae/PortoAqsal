// =====================================================
//  DATA
//  Data disimpan di browser (localStorage), jadi kalau
//  halaman di-refresh datanya nggak hilang.
// =====================================================
var KUNCI = "data-transaksi";

var dataAwal = [
  { nasabah: "Ahmad Yani", tanggal: "2024-12-03", masuk: 1000000, keluar: 0, keterangan: "tabungan", terdaftar: "03 December 2024 11:26:24" }
];

function ambilData() {
  var simpanan = localStorage.getItem(KUNCI);
  return simpanan ? JSON.parse(simpanan) : dataAwal;
}

function simpanData(data) {
  localStorage.setItem(KUNCI, JSON.stringify(data));
}

var semuaData = ambilData();
var halamanSekarang = 1;

// =====================================================
//  FUNGSI BANTUAN
// =====================================================
function rupiah(angka) {
  return "Rp. " + Number(angka).toLocaleString("id-ID");
}

var namaBulan = ["January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"];

function formatTanggal(teks) {
  var t = new Date(teks);
  return String(t.getDate()).padStart(2, "0") + " " + namaBulan[t.getMonth()] + " " + t.getFullYear();
}

function waktuSekarang() {
  var t = new Date();
  var jam = [t.getHours(), t.getMinutes(), t.getSeconds()]
    .map(function (x) { return String(x).padStart(2, "0"); }).join(":");
  return String(t.getDate()).padStart(2, "0") + " " + namaBulan[t.getMonth()] + " " + t.getFullYear() + " " + jam;
}

// Biar teks dari user aman ditampilkan di tabel
function aman(teks) {
  var div = document.createElement("div");
  div.textContent = teks;
  return div.innerHTML;
}

// =====================================================
//  JAM DI HEADER
// =====================================================
var hari = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
var bulanIndo = ["Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

function updateJam() {
  var t = new Date();
  var jam = [t.getHours(), t.getMinutes(), t.getSeconds()]
    .map(function (x) { return String(x).padStart(2, "0"); }).join(":");
  document.getElementById("jam").textContent =
    hari[t.getDay()] + ", " + String(t.getDate()).padStart(2, "0") + " " +
    bulanIndo[t.getMonth()] + " " + t.getFullYear() + " " + jam;
}
updateJam();
setInterval(updateJam, 1000);

document.getElementById("nama-user").textContent = sessionStorage.getItem("nama") || "Administrator";

// =====================================================
//  PINDAH HALAMAN (MENU SIDEBAR)
// =====================================================
function bukaHalaman(nama) {
  document.querySelectorAll(".halaman").forEach(function (h) { h.style.display = "none"; });
  document.getElementById("halaman-" + nama).style.display = "block";

  document.querySelectorAll(".menu li").forEach(function (li) { li.classList.remove("active"); });
  document.querySelector('.menu li[data-halaman="' + nama + '"]').classList.add("active");

  if (nama === "dashboard") updateDashboard();
}

document.querySelectorAll(".menu li[data-halaman]").forEach(function (li) {
  li.addEventListener("click", function (e) {
    e.preventDefault();
    bukaHalaman(li.getAttribute("data-halaman"));
  });
});

// Tombol garis tiga untuk sembunyiin sidebar
document.getElementById("burger").addEventListener("click", function () {
  document.body.classList.toggle("sidebar-tutup");
});

// Sign out
document.getElementById("tombol-logout").addEventListener("click", function (e) {
  e.preventDefault();
  konfirmasi("Sign Out", "Yakin mau keluar?", function () {
    sessionStorage.clear();
    window.location.href = "login.html";
  });
});

// =====================================================
//  TABEL
// =====================================================
function dataTersaring() {
  var kata = document.getElementById("cari").value.toLowerCase();
  return semuaData
    .map(function (d, i) { d.index = i; return d; })
    .filter(function (d) {
      return (d.nasabah + " " + d.keterangan + " " + formatTanggal(d.tanggal)).toLowerCase().indexOf(kata) !== -1;
    });
}

function tampilkanTabel() {
  var data = dataTersaring();
  var perHalaman = Number(document.getElementById("jumlah-tampil").value);
  var totalHalaman = Math.max(1, Math.ceil(data.length / perHalaman));
  if (halamanSekarang > totalHalaman) halamanSekarang = totalHalaman;

  var mulai = (halamanSekarang - 1) * perHalaman;
  var potong = data.slice(mulai, mulai + perHalaman);

  var html = "";
  potong.forEach(function (d, i) {
    html += "<tr>" +
      "<td>" + (mulai + i + 1) + "</td>" +
      "<td>" + aman(d.nasabah) + "</td>" +
      "<td>" + formatTanggal(d.tanggal) + "</td>" +
      "<td>" + (d.masuk ? rupiah(d.masuk) : "") + "</td>" +
      "<td>" + (d.keluar ? rupiah(d.keluar) : "") + "</td>" +
      "<td>" + aman(d.keterangan) + "</td>" +
      "<td>" + d.terdaftar + "</td>" +
      "<td>" +
      '<button class="btn-kecil oranye" onclick="formData(' + d.index + ')">Edit</button> ' +
      '<button class="btn-kecil merah" onclick="hapusSatu(' + d.index + ')">Delete</button>' +
      "</td></tr>";
  });
  if (potong.length === 0) {
    html = '<tr><td colspan="8" class="kosong">Belum ada data</td></tr>';
  }
  document.getElementById("isi-tabel").innerHTML = html;

  // Info jumlah data
  var sampai = Math.min(mulai + perHalaman, data.length);
  document.getElementById("info-tabel").textContent =
    "Showing " + (data.length ? mulai + 1 : 0) + " to " + sampai + " of " + data.length + " entries";

  // Tombol halaman
  var pag = '<a href="#" data-ke="' + (halamanSekarang - 1) + '">Previous</a>';
  for (var h = 1; h <= totalHalaman; h++) {
    pag += '<a href="#" data-ke="' + h + '"' + (h === halamanSekarang ? ' class="aktif"' : "") + ">" + h + "</a>";
  }
  pag += '<a href="#" data-ke="' + (halamanSekarang + 1) + '">Next</a>';
  document.getElementById("pagination").innerHTML = pag;

  document.querySelectorAll("#pagination a").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      var ke = Number(a.getAttribute("data-ke"));
      if (ke >= 1 && ke <= totalHalaman) {
        halamanSekarang = ke;
        tampilkanTabel();
      }
    });
  });
}

document.getElementById("cari").addEventListener("input", function () {
  halamanSekarang = 1;
  tampilkanTabel();
});
document.getElementById("jumlah-tampil").addEventListener("change", function () {
  halamanSekarang = 1;
  tampilkanTabel();
});

// =====================================================
//  POPUP (MODAL)
// =====================================================
function bukaModal(judul, isiHtml) {
  document.getElementById("modal-judul").textContent = judul;
  document.getElementById("modal-isi").innerHTML = isiHtml;
  document.getElementById("modal").classList.add("tampil");
}

function tutupModal() {
  document.getElementById("modal").classList.remove("tampil");
}

document.getElementById("modal-tutup").addEventListener("click", tutupModal);
document.getElementById("modal").addEventListener("click", function (e) {
  if (e.target.id === "modal") tutupModal(); // klik area gelap = tutup
});

function konfirmasi(judul, pesan, kalauYa) {
  bukaModal(judul,
    "<p>" + pesan + "</p>" +
    '<div class="modal-tombol">' +
    '<button class="btn abu" id="tidak">Batal</button> ' +
    '<button class="btn merah" id="ya">Ya</button></div>');
  document.getElementById("tidak").onclick = tutupModal;
  document.getElementById("ya").onclick = function () {
    tutupModal();
    kalauYa();
  };
}

// =====================================================
//  TAMBAH & EDIT DATA
// =====================================================
function formData(index) {
  var edit = index !== undefined;
  var d = edit ? semuaData[index] : { nasabah: "", tanggal: new Date().toISOString().slice(0, 10), masuk: 0, keluar: 0, keterangan: "" };
  var jenis = d.keluar > 0 ? "keluar" : "masuk";
  var nominal = d.keluar > 0 ? d.keluar : d.masuk;

  bukaModal(edit ? "Edit Data" : "Tambah Data",
    '<form id="form-data">' +
    '<label>Nama Nasabah</label><input id="f-nasabah" required value="' + aman(d.nasabah) + '">' +
    '<label>Tanggal</label><input type="date" id="f-tanggal" required value="' + d.tanggal + '">' +
    '<label>Jenis</label><select id="f-jenis">' +
    '<option value="masuk"' + (jenis === "masuk" ? " selected" : "") + ">Masuk</option>" +
    '<option value="keluar"' + (jenis === "keluar" ? " selected" : "") + ">Keluar</option></select>" +
    '<label>Nominal (Rp)</label><input type="number" id="f-nominal" min="1" required value="' + (nominal || "") + '">' +
    '<label>Keterangan</label><input id="f-keterangan" value="' + aman(d.keterangan) + '">' +
    '<div class="modal-tombol"><button type="button" class="btn abu" id="batal">Batal</button> ' +
    '<button type="submit" class="btn biru">Simpan</button></div>' +
    "</form>");

  document.getElementById("batal").onclick = tutupModal;
  document.getElementById("form-data").onsubmit = function (e) {
    e.preventDefault();
    var nominalBaru = Number(document.getElementById("f-nominal").value);
    var jenisBaru = document.getElementById("f-jenis").value;
    var baru = {
      nasabah: document.getElementById("f-nasabah").value,
      tanggal: document.getElementById("f-tanggal").value,
      masuk: jenisBaru === "masuk" ? nominalBaru : 0,
      keluar: jenisBaru === "keluar" ? nominalBaru : 0,
      keterangan: document.getElementById("f-keterangan").value,
      terdaftar: edit ? d.terdaftar : waktuSekarang()
    };
    if (edit) {
      semuaData[index] = baru;
    } else {
      semuaData.push(baru);
    }
    simpanData(semuaData);
    tutupModal();
    tampilkanTabel();
  };
}

document.getElementById("btn-tambah").addEventListener("click", function () { formData(); });

// =====================================================
//  HAPUS
// =====================================================
function hapusSatu(index) {
  konfirmasi("Hapus Data", "Yakin hapus transaksi <b>" + aman(semuaData[index].nasabah) + "</b>?", function () {
    semuaData.splice(index, 1);
    simpanData(semuaData);
    tampilkanTabel();
  });
}

document.getElementById("btn-hapus-semua").addEventListener("click", function () {
  konfirmasi("Hapus Transaksi", "Semua data transaksi akan dihapus. Lanjut?", function () {
    semuaData = [];
    simpanData(semuaData);
    tampilkanTabel();
  });
});

// =====================================================
//  CEK SALDO & REKAP
// =====================================================
function hitungTotal() {
  var masuk = 0, keluar = 0;
  semuaData.forEach(function (d) { masuk += Number(d.masuk); keluar += Number(d.keluar); });
  return { masuk: masuk, keluar: keluar, saldo: masuk - keluar };
}

document.getElementById("btn-saldo").addEventListener("click", function () {
  var t = hitungTotal();
  bukaModal("Cek Saldo", '<p class="saldo-besar">' + rupiah(t.saldo) + "</p><p>Total masuk dikurangi total keluar.</p>");
});

document.getElementById("btn-rekap").addEventListener("click", function () {
  var rekap = {};
  semuaData.forEach(function (d) {
    if (!rekap[d.nasabah]) rekap[d.nasabah] = { masuk: 0, keluar: 0 };
    rekap[d.nasabah].masuk += Number(d.masuk);
    rekap[d.nasabah].keluar += Number(d.keluar);
  });
  var html = "<table><thead><tr><th>Nasabah</th><th>Masuk</th><th>Keluar</th><th>Saldo</th></tr></thead><tbody>";
  Object.keys(rekap).forEach(function (n) {
    var r = rekap[n];
    html += "<tr><td>" + aman(n) + "</td><td>" + rupiah(r.masuk) + "</td><td>" + rupiah(r.keluar) + "</td><td>" + rupiah(r.masuk - r.keluar) + "</td></tr>";
  });
  if (!Object.keys(rekap).length) html += '<tr><td colspan="4" class="kosong">Belum ada data</td></tr>';
  html += "</tbody></table>";
  bukaModal("Rekap Data per Nasabah", html);
});

// =====================================================
//  EXPORT EXCEL (file .csv, bisa dibuka di Excel)
// =====================================================
document.getElementById("btn-export").addEventListener("click", function () {
  var baris = [["No", "Nasabah", "Tanggal", "Masuk", "Keluar", "Keterangan", "Terdaftar"]];
  semuaData.forEach(function (d, i) {
    baris.push([i + 1, d.nasabah, d.tanggal, d.masuk, d.keluar, d.keterangan, d.terdaftar]);
  });
  var csv = baris.map(function (b) {
    return b.map(function (x) { return '"' + String(x).replace(/"/g, '""') + '"'; }).join(";");
  }).join("\n");

  var file = new Blob(["﻿" + csv], { type: "text/csv" });
  var link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = "data-transaksi.csv";
  link.click();
});

// =====================================================
//  DASHBOARD
// =====================================================
function updateDashboard() {
  var t = hitungTotal();
  document.getElementById("total-masuk").textContent = rupiah(t.masuk);
  document.getElementById("total-keluar").textContent = rupiah(t.keluar);
  document.getElementById("total-saldo").textContent = rupiah(t.saldo);
  document.getElementById("total-transaksi").textContent = semuaData.length;
}

// =====================================================
//  JALAN PERTAMA KALI
// =====================================================
tampilkanTabel();
bukaHalaman("transaksi");
