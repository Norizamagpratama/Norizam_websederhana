// ===== 1. Pengaturan Supabase =====
// Isi dengan data dari dashboard Supabase.
// Pakai publishable key (atau anon key), JANGAN secret / service_role key.
const SUPABASE_URL = "";
const SUPABASE_KEY = "";

// Koneksi hanya dibuat kalau URL dan key sudah diisi
const db = SUPABASE_URL && SUPABASE_KEY
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY)
  : null;

// ===== 2. Data produk =====
// Untuk memakai foto asli: simpan foto di folder "images",
// lalu isi bagian gambar, contoh: gambar: "images/kaos-biru.jpg"
const daftarProduk = [
  { nama: "Long Sleeve Sensors Air-Flex white", harga: 335000, warna: "#f4f4f2", model: "panjang", gambar: "",
    deskripsi: "Kaos lengan panjang berwarna putih dengan bahan yang ringan." },
  { nama: "Heavyweight Tshirt Kaos Riot Benhur 16s", harga: 199000, warna: "#1f3fb5", model: "kaos", gambar: "",
    deskripsi: "Kaos katun tebal 16s warna biru benhur dengan sablon di bagian depan." },
  { nama: "Heavyweight Tshirt Kaos Polos Pocket Boxy Fit White", harga: 149000, warna: "#ffffff", model: "kaos", gambar: "",
    deskripsi: "Kaos polos putih potongan boxy dengan saku di dada." },
  { nama: "Flannel Plaid 9 Light Grey", harga: 349000, warna: "#b9b9c2", model: "flanel", gambar: "",
    deskripsi: "Kemeja flanel motif kotak-kotak abu muda." },
  { nama: "Anorak Jacket Thread Trap Black", harga: 449000, warna: "#1d1d1f", model: "jaket", gambar: "",
    deskripsi: "Jaket anorak hitam dengan beberapa saku depan." },
  { nama: "Tshirt Kaos Stairway Black", harga: 239000, warna: "#141414", model: "kaos", gambar: "",
    deskripsi: "Kaos hitam dengan sablon di bagian depan." }
];

// Gambar sementara (SVG sederhana) kalau foto asli belum ada
function buatGambar(produk) {
  const panjang = produk.model !== "kaos";
  const bentuk = panjang
    ? "M38 25 L52 20 Q60 28 68 20 L82 25 L106 118 L92 122 L84 70 L86 135 L34 135 L36 70 L28 122 L14 118 Z"
    : "M38 25 L52 20 Q60 30 68 20 L82 25 L108 50 L94 68 L86 60 L86 135 L34 135 L34 60 L26 68 L12 50 Z";

  let hiasan = "";
  if (produk.model === "flanel") {
    hiasan = '<path d="M60 26V135M46 62V135M74 62V135M34 65H86M34 90H86M34 115H86" stroke="#44444f" stroke-width="1.5" fill="none"/>';
  } else if (produk.model === "jaket") {
    hiasan = '<path d="M60 26V135M40 80h15v18H40zM65 80h15v18H65z" stroke="#777" fill="none"/>';
  }

  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 160">' +
    '<path d="' + bentuk + '" fill="' + produk.warna + '" stroke="#bbb"/>' + hiasan + '</svg>';
  return "data:image/svg+xml," + encodeURIComponent(svg);
}

function formatRupiah(angka) {
  return "Rp" + angka.toLocaleString("id-ID");
}

// ===== 3. Mengambil elemen HTML =====
const wadahProduk = document.getElementById("daftar-produk");
const status = document.getElementById("status");
const isiPesanan = document.getElementById("isi-pesanan");
const jendela = document.getElementById("jendela-detail");
const form = document.getElementById("form-beli");
const inputJumlah = document.getElementById("jumlah");
const teksTotal = document.getElementById("total");
const pesanForm = document.getElementById("pesan-form");
const tombolBeli = document.getElementById("tombol-beli");

let produkDipilih = null;

// ===== 4. Menampilkan produk di rel =====
daftarProduk.forEach(function (produk) {
  const tombol = document.createElement("button");
  tombol.type = "button";
  tombol.className = "produk";

  const gambar = document.createElement("img");
  gambar.src = produk.gambar || buatGambar(produk);
  gambar.alt = produk.nama;

  const nama = document.createElement("span");
  nama.className = "nama";
  nama.textContent = produk.nama;

  const harga = document.createElement("span");
  harga.className = "harga";
  harga.textContent = formatRupiah(produk.harga);

  tombol.append(gambar, nama, harga);
  tombol.addEventListener("click", function () {
    bukaDetail(produk);
  });
  wadahProduk.appendChild(tombol);
});

// ===== 5. Jendela detail =====
function bukaDetail(produk) {
  produkDipilih = produk;
  form.reset();
  pesanForm.textContent = "";

  const gambar = document.getElementById("detail-gambar");
  gambar.src = produk.gambar || buatGambar(produk);
  gambar.alt = produk.nama;
  document.getElementById("detail-nama").textContent = produk.nama;
  document.getElementById("detail-harga").textContent = formatRupiah(produk.harga);
  document.getElementById("detail-deskripsi").textContent = produk.deskripsi;

  hitungTotal();
  jendela.showModal();
}

function hitungTotal() {
  teksTotal.textContent = formatRupiah(produkDipilih.harga * Number(inputJumlah.value));
}

inputJumlah.addEventListener("input", hitungTotal);

document.getElementById("tombol-tutup").addEventListener("click", function () {
  jendela.close();
});

// ===== 6. Tambah data (INSERT) =====
form.addEventListener("submit", async function (event) {
  event.preventDefault(); // supaya halaman tidak reload

  if (!db) {
    pesanForm.textContent = "Database belum terhubung. Isi URL dan key di script.js.";
    return;
  }

  tombolBeli.disabled = true;
  pesanForm.textContent = "Menyimpan...";

  const { error } = await db.from("pesanan").insert({
    nama: document.getElementById("nama").value.trim(),
    wa: document.getElementById("wa").value.trim(),
    produk: produkDipilih.nama,
    ukuran: document.getElementById("ukuran").value,
    jumlah: Number(inputJumlah.value)
  });

  tombolBeli.disabled = false;

  if (error) {
    pesanForm.textContent = "Gagal menyimpan: " + error.message;
    return;
  }

  form.reset();
  hitungTotal();
  pesanForm.textContent = "Pesanan berhasil dikirim!";
  ambilPesanan();
});

// ===== 7. Ambil data (SELECT) =====
async function ambilPesanan() {
  if (!db) {
    status.textContent = "Database belum terhubung.";
    return;
  }

  // Nomor WA sengaja tidak diambil supaya tidak tampil ke publik
  const { data, error } = await db
    .from("pesanan")
    .select("nama, produk, ukuran, jumlah")
    .order("id", { ascending: false })
    .limit(10);

  if (error) {
    status.textContent = "Gagal mengambil data: " + error.message;
    return;
  }

  status.textContent = "";
  if (data.length === 0) return;

  isiPesanan.textContent = "";
  data.forEach(function (pesanan) {
    const baris = document.createElement("tr");
    [pesanan.nama, pesanan.produk, pesanan.ukuran, pesanan.jumlah].forEach(function (nilai) {
      const sel = document.createElement("td");
      sel.textContent = nilai;
      baris.appendChild(sel);
    });
    isiPesanan.appendChild(baris);
  });
}

ambilPesanan();
