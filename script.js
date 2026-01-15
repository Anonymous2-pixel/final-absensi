const FIREBASE_URL = "https://absensi-teknisi-f4fc8-default-rtdb.asia-southeast1.firebasedatabase.app/absensi.json";

const dataSiswa = [
    { id: "siswa01", pass: "tek01", nama: "Ricko Septyan Ramadhan" },
    { id: "siswa02", pass: "tek02", nama: "Roiz Zul Umam" },
    { id: "siswa03", pass: "tek03", nama: "Aderama Kharisma Dwi Putra" },
    { id: "siswa04", pass: "tek04", nama: "Rizla Fattah Robanni" },
    { id: "siswa05", pass: "tek05", nama: "Ahmad Ammar Riza" },
    { id: "siswa06", pass: "tek06", nama: "Muhammad Danang Prayoga" },
    { id: "siswa07", pass: "tek07", nama: "Muhammad Ofikurahman" },
    { id: "siswa08", pass: "tek08", nama: "Muhammad Sofri" },
    { id: "siswa09", pass: "tek09", nama: "Ahmad Yuda Felana" },
    { id: "siswa10", pass: "tek10", nama: "Abdillah Ashidiqi Fawwas" },
    { id: "siswa11", pass: "tek11", nama: "Ikfi Zaenol Makki" },
    { id: "siswa12", pass: "tek12", nama: "Muhammad Afif Wijaya" },
    { id: "siswa13", pass: "tek13", nama: "Zilvatul Noviah" },
    { id: "siswa14", pass: "tek14", nama: "Dwi Clara Novita" },
    { id: "siswa15", pass: "tek15", nama: "Alyyu Dita Sahibarani" },
    { id: "siswa16", pass: "tek16", nama: "MUhammad Bagas Adywangsa" },
    { id: "siswa17", pass: "tek17", nama: "Moch Bambang Subanrio Walian Toro" },
    { id: "siswa18", pass: "tek18", nama: "Ziskin Akylahara" },
    { id: "siswa19", pass: "tek19", nama: "Muhammad Ridho Efendi" },
    { id: "siswa20", pass: "tek20", nama: "Moch Aditya Dwi Putra" },
    { id: "siswa21", pass: "tek21", nama: "Sohebbur Izzar" },
    { id: "admin",   pass: "admin1122", nama: "Instruktur TKJ" }
];

const audio = document.getElementById('bg-music');

// --- MESIN MUSIK (AGRESIF AUTOSTART) ---
function tryPlayMusic() {
    audio.play().then(() => { audio.volume = 0.4; }).catch(() => {
        console.log("Autoplay diblokir, menunggu klik user...");
    });
}
window.addEventListener('load', tryPlayMusic);
document.addEventListener('click', () => { if(audio.paused) audio.play(); audio.volume = 0.4; }, { once: true });

function toggleMusic() {
    const icon = document.getElementById('music-icon');
    audio.paused ? (audio.play(), icon.innerText = "🎵") : (audio.pause(), icon.innerText = "🔇");
}

// --- MESIN LOGIN ---
document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const u = document.getElementById('username').value.trim();
    const p = document.getElementById('password').value.trim();
    const user = dataSiswa.find(s => s.id === u && s.pass === p);
    if (user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
        user.id === 'admin' ? tampilkanAdmin() : tampilkanDashboard(user);
    } else { alert("ID atau Password salah!"); }
});

window.onload = () => {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    if (user) user.id === 'admin' ? tampilkanAdmin() : tampilkanDashboard(user);
    tryPlayMusic();
};

// --- MESIN DASHBOARD & PROTEKSI ---
async function tampilkanDashboard(user) {
    document.getElementById('login-page').classList.add('hidden');
    document.getElementById('dashboard-page').classList.remove('hidden');
    document.getElementById('user-display').innerText = user.nama;
    document.getElementById('current-date').innerText = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    await cekAbsen(user.id);
}

async function cekAbsen(userId) {
    const statusLabel = document.getElementById('absensi-status');
    const btnHadir = document.getElementById('btn-hadir');
    const btnIzin = document.getElementById('btn-izin');
    const tgl = new Date().toLocaleDateString('id-ID');
    try {
        const res = await fetch(FIREBASE_URL);
        const data = await res.json();
        const sudah = data ? Object.values(data).some(d => d.id === userId && d.tanggal === tgl) : false;
        if (sudah) {
            statusLabel.innerText = "SUDAH ABSEN HARI INI ✅";
            statusLabel.style.color = "#22c55e";
            btnHadir.disabled = true; btnIzin.disabled = true;
        } else {
            statusLabel.innerText = "SIAP ABSEN";
            statusLabel.style.color = "#00d4ff";
            btnHadir.disabled = false; btnIzin.disabled = false;
        }
    } catch (e) { statusLabel.innerText = "GANGGUAN KONEKSI"; }
}

async function kirimAbsen(status) {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    const dataAbsen = { id: user.id, nama: user.nama, tanggal: new Date().toLocaleDateString('id-ID'), jam: new Date().toLocaleTimeString('id-ID'), status: status };
    if(confirm(`Kirim absen ${status}?`)) {
        await fetch(FIREBASE_URL, { method: 'POST', body: JSON.stringify(dataAbsen) });
        alert("Berhasil!"); cekAbsen(user.id);
    }
}

// --- MESIN ADMIN ---
function tampilkanAdmin() {
    document.getElementById('login-page').classList.add('hidden');
    document.getElementById('report-page').classList.remove('hidden');
    renderTable();
}

async function renderTable() {
    const body = document.getElementById('table-body');
    body.innerHTML = "<tr><td colspan='6' style='text-align:center;'>Syncing...</td></tr>";
    const res = await fetch(FIREBASE_URL);
    const data = await res.json();
    if(!data) { body.innerHTML = "<tr><td colspan='6' style='text-align:center;'>Database Kosong.</td></tr>"; return; }
    let content = ""; let no = 1;
    Object.keys(data).reverse().forEach(k => {
        const d = data[k];
        content += `<tr><td>${no++}</td><td><b>${d.nama}</b></td><td>${d.id}</td><td>${d.tanggal}</td><td>${d.jam}</td><td><b>${d.status}</b></td></tr>`;
    });
    body.innerHTML = content;
}

async function hapusSemuaData() {
    if(confirm("Hapus semua data?")) { await fetch(FIREBASE_URL, { method: 'DELETE' }); renderTable(); }
}

function togglePassword() {
    const p = document.getElementById('password');
    p.type = p.type === 'password' ? 'text' : 'password';
}

function logout() { localStorage.removeItem('currentUser'); location.reload(); }