/* DATA USAHA — sesuaikan dengan informasi resmi Calf sebelum dipublikasikan.
   Nomor WhatsApp gunakan format 62xxxxxxxxxxx tanpa tanda + atau spasi. */
const CALF = {
  whatsapp: "6281234567890", // GANTI nomor WhatsApp resmi
  address: "Galaxy, Bekasi, Jawa Barat", // GANTI alamat lengkap
  instagram: "https://www.instagram.com/", // GANTI akun Instagram resmi
  hours: {
    0: ["10:00", "22:00"], // Minggu
    1: ["10:00", "22:00"], // Senin
    2: ["10:00", "22:00"], // Selasa
    3: ["10:00", "22:00"], // Rabu
    4: ["10:00", "22:00"], // Kamis
    5: ["10:00", "22:00"], // Jumat
    6: ["10:00", "22:00"]  // Sabtu
  }
};

/* DATA PILIHAN CONTOH — ganti dengan produk/layanan Calf dan harga sebenarnya.
   Field "photo" masih memakai foto stok umum dari internet karena belum ada foto menu asli Calf;
   ganti dengan path foto asli (mis. "images/menu-01.jpg") setelah tersedia. */
const ITEMS = [
  { id: 1, name: "Pilihan Calf 01", category: "kategori-a", description: "Deskripsi singkat produk atau layanan pertama.", price: 25000, photo: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=200&q=60" },
  { id: 2, name: "Pilihan Calf 02", category: "kategori-a", description: "Deskripsi singkat produk atau layanan kedua.", price: 35000, photo: "https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=200&q=60" },
  { id: 3, name: "Pilihan Calf 03", category: "kategori-b", description: "Deskripsi singkat produk atau layanan ketiga.", price: 45000, photo: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=200&q=60" },
  { id: 4, name: "Pilihan Calf 04", category: "kategori-b", description: "Deskripsi singkat produk atau layanan keempat.", price: 55000, photo: "https://images.unsplash.com/photo-1517686469429-8bdb88b9f907?auto=format&fit=crop&w=200&q=60" },
  { id: 5, name: "Paket Calf 01", category: "paket", description: "Contoh paket pilihan dengan kombinasi produk.", price: 75000, photo: "https://images.unsplash.com/photo-1506459225024-1428097a7e18?auto=format&fit=crop&w=200&q=60" },
  { id: 6, name: "Paket Calf 02", category: "paket", description: "Contoh paket pilihan untuk kebutuhan khusus.", price: 95000, photo: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=200&q=60" }
];

const productList = document.querySelector("#productList");
const itemCount = document.querySelector("#itemCount");
const rupiah = amount => new Intl.NumberFormat("id-ID", {
  style: "currency", currency: "IDR", maximumFractionDigits: 0
}).format(amount);

function renderItems(category = "semua") {
  const visibleItems = category === "semua"
    ? ITEMS
    : ITEMS.filter(item => item.category === category);

  productList.replaceChildren();
  visibleItems.forEach(item => {
    const row = document.createElement("div");
    row.className = "product-row";

    const photo = document.createElement("img");
    photo.className = "product-photo";
    photo.src = item.photo;
    photo.alt = "";
    photo.loading = "lazy";

    const info = document.createElement("div");
    info.className = "product-info";
    const name = document.createElement("strong");
    name.className = "product-name";
    name.textContent = item.name;
    const description = document.createElement("span");
    description.className = "product-description";
    description.textContent = item.description;
    info.append(name, description);

    const dots = document.createElement("span");
    dots.className = "dot-leader";
    dots.setAttribute("aria-hidden", "true");

    const price = document.createElement("strong");
    price.className = "product-price";
    price.textContent = rupiah(item.price);

    const order = document.createElement("button");
    order.className = "product-order";
    order.type = "button";
    order.textContent = "Pesan pilihan ↗";
    order.addEventListener("click", () => openOrder(item));

    row.append(photo, info, dots, price, order);
    productList.append(row);
  });
  itemCount.textContent = `${visibleItems.length} pilihan`;
}

function openOrder(item) {
  const message = `Halo Calf! Saya tertarik dengan ${item.name} (${rupiah(item.price)}). Mohon informasi lebih lanjut dan cara pemesanannya.`;
  window.open(`https://wa.me/${CALF.whatsapp}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
}

renderItems();
document.querySelectorAll(".filter-button").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filter-button").forEach(filter => {
      filter.classList.remove("selected");
      filter.setAttribute("aria-pressed", "false");
    });
    button.classList.add("selected");
    button.setAttribute("aria-pressed", "true");
    renderItems(button.dataset.category);
  });
});

/* Status operasional memakai zona waktu Asia/Jakarta (WIB). */
const toMinutes = time => {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
};
function updateBusinessStatus() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  }).formatToParts(new Date());
  const timeParts = Object.fromEntries(parts.map(part => [part.type, part.value]));
  const dayIndex = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(timeParts.weekday);
  const now = Number(timeParts.hour) * 60 + Number(timeParts.minute);
  const schedule = CALF.hours[dayIndex];
  const status = document.querySelector("#openStatus");
  const dot = document.querySelector("#statusDot");
  const today = document.querySelector("#todayHours");

  if (!schedule) {
    status.textContent = "Tutup hari ini";
    today.textContent = "Tidak ada jadwal operasional";
    dot.classList.add("closed");
    return;
  }

  const [opening, closing] = schedule;
  const openNow = now >= toMinutes(opening) && now < toMinutes(closing);
  status.textContent = openNow ? "Sedang buka" : "Sedang tutup";
  today.textContent = `Hari ini · ${opening}–${closing} WIB`;
  dot.classList.toggle("closed", !openNow);
}
updateBusinessStatus();
setInterval(updateBusinessStatus, 60000);

/* Hubungkan alamat, Google Maps, WhatsApp, dan media sosial. */
document.querySelector("#businessAddress").textContent = CALF.address;
document.querySelector("#footerAddress").textContent = CALF.address;
document.querySelector("#directionsLink").href =
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Calf " + CALF.address)}`;
document.querySelector("#mapFrame").src =
  `https://www.google.com/maps?q=${encodeURIComponent("Calf " + CALF.address)}&output=embed`;

const initialMessage = "Halo Calf! Saya ingin bertanya tentang produk atau layanan dan informasi pemesanan.";
const whatsappURL = `https://wa.me/${CALF.whatsapp}?text=${encodeURIComponent(initialMessage)}`;
document.querySelector("#whatsappButton").href = whatsappURL;
document.querySelector("#footerWhatsapp").href = whatsappURL;
document.querySelector("#socialInstagram").href = CALF.instagram;
document.querySelector("#currentYear").textContent = new Date().getFullYear();

/* Navigasi seluler dengan status aksesibilitas. */
const toggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".navigation");
toggle.addEventListener("click", () => {
  const isOpen = navigation.classList.toggle("open");
  toggle.setAttribute("aria-expanded", String(isOpen));
  toggle.setAttribute("aria-label", isOpen ? "Tutup navigasi" : "Buka navigasi");
});
navigation.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    navigation.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Buka navigasi");
  });
});