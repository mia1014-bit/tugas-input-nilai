// js/logic.js
/**
 * ============================================================================
 * LOGIC LAYER - Firebase Firestore Modular V11 Syntax
 * ============================================================================
 * Logika penyimpanan dan pemuatan data menggunakan sintaks Modular terbaru.
 * ============================================================================
 */

import { db, auth, appId } from "./firebase-config.js";
import { collection, addDoc, getDocs } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

// ============================================================================
// KONSTANTA & PATH
// ============================================================================
const COLLECTION_NAME = "nilai";

// Path untuk koleksi (menggunakan struktur sederhana untuk aplikasi lokal)
// Jika Anda menjalankan di lingkungan khusus, hapus saja `appId` dari path.
function getCollectionPath(collectionName = COLLECTION_NAME) {
    // Untuk lingkungan lokal, kita akan menggunakan koleksi 'nilai' langsung
    // Jika perlu path yang lebih kompleks, gunakan: `artifacts/${appId}/public/data/${collectionName}`
    return collectionName; 
}

// ============================================================================
// VALIDASI INPUT
// ============================================================================
function validasiInput(nim, nama, mk, nilai) {
    if (!nim || !nama || !mk || !nilai) {
        showNotification(
            "Validasi Gagal",
            "Semua field harus diisi!",
            "error"
        );
        return false;
    }

    const nilaiFloat = parseFloat(nilai);
    if (isNaN(nilaiFloat) || nilaiFloat < 0 || nilaiFloat > 100) {
        showNotification(
            "Validasi Gagal",
            "Nilai harus berupa angka antara 0 hingga 100.",
            "error"
        );
        return false;
    }

    return true;
}

// ============================================================================
// SIMPAN DATA KE FIRESTORE (Modular V11)
// ============================================================================
async function simpanData(data) {
    try {
        // Sintaks Modular: addDoc(collection(db, path), data)
        const nilaiCollectionRef = collection(db, getCollectionPath());
        await addDoc(nilaiCollectionRef, data);

        showNotification(
            "Berhasil!",
            "Data nilai mahasiswa berhasil disimpan.",
            "success"
        );

        return true;
    } catch (error) {
        console.error("Error saat menyimpan data: ", error);
        showNotification(
            "Gagal Menyimpan",
            "Terjadi kesalahan: " + error.message,
            "error"
        );
        return false;
    }
}

// ============================================================================
// LOAD DATA DARI FIRESTORE (Modular V11)
// ============================================================================
async function loadData() {
    const tableBody = document.getElementById("nilaiTableBody");
    if (!tableBody) return;

    // Tampilkan status memuat
    tableBody.innerHTML =
        '<tr><td colspan="5" class="text-center text-info"><div class="spinner-border spinner-border-sm"></div> Memuat data...</td></tr>';

    try {
        // Sintaks Modular: getDocs(collection(db, path))
        const nilaiCollectionRef = collection(db, getCollectionPath());
        const querySnapshot = await getDocs(nilaiCollectionRef);

        tableBody.innerHTML = "";

        if (querySnapshot.empty) {
            tableBody.innerHTML =
                '<tr><td colspan="5" class="text-center text-muted">Belum ada data nilai.</td></tr>';
            return;
        }

        let nomor = 1;

        querySnapshot.forEach((doc) => {
            const data = doc.data();
            const row = tableBody.insertRow();

            // No
            const cellNo = row.insertCell(0);
            cellNo.textContent = nomor++;
            cellNo.classList.add("text-center", "font-weight-bold");

            // Nama
            row.insertCell(1).textContent = data.nama || "-";

            // NIM
            row.insertCell(2).textContent = data.nim || "-";

            // Mata Kuliah
            row.insertCell(3).textContent = data.mataKuliah || "-";

            // Nilai
            const cellNilai = row.insertCell(4);
            cellNilai.textContent = data.nilai ? parseFloat(data.nilai).toFixed(1) : "-";
            cellNilai.classList.add("text-center", "font-weight-bold");
        });
    } catch (error) {
        console.error("Error saat memuat data: ", error);
        tableBody.innerHTML =
            '<tr><td colspan="5" class="text-center text-danger">Gagal memuat data: ' + error.message + '</td></tr>';
    }
}

// ============================================================================
// TOAST NOTIFICATION (Tanpa Perubahan, mengandalkan jQuery Bootstrap)
// ============================================================================
function showNotification(title, message, type) {
    let toastContainer = document.querySelector(".toast-container");

    if (!toastContainer) {
        toastContainer = document.createElement("div");
        toastContainer.className = "toast-container";
        document.body.appendChild(toastContainer);
    }

    const toastEl = document.createElement("div");
    toastEl.className = "toast";
    toastEl.setAttribute("role", "alert");
    toastEl.setAttribute("data-delay", "4000");

    const icon = type === "success" ? "✓" : "✕";
    const bgColor = type === "success" ? "#1e88e5" : "#e53935";

    toastEl.innerHTML = `
        <div class="toast-header" style="background: ${bgColor}; color: white; border: none;">
            <strong class="mr-auto">${icon} ${title}</strong>
            <button type="button" class="ml-2 mb-1 close" data-dismiss="toast">
                <span style="color: white;">&times;</span>
            </button>
        </div>
        <div class="toast-body">${message}</div>
    `;

    toastContainer.appendChild(toastEl);
    $(toastEl).toast("show");

    $(toastEl).on("hidden.bs.toast", function () {
        toastEl.remove();
    });
}

// ============================================================================
// EVENT LISTENERS
// ============================================================================

// Halaman Input Nilai (index.html)
if (document.getElementById("nilaiForm")) {
    document.getElementById("nilaiForm").addEventListener("submit", async function (e) {
        e.preventDefault();

        const nim = document.getElementById("nim").value.trim();
        const nama = document.getElementById("nama").value.trim();
        const mataKuliah = document.getElementById("mataKuliah").value;
        const nilai = document.getElementById("nilai").value;

        const btnSimpan = document.getElementById("btnSimpan");

        if (validasiInput(nim, nama, mataKuliah, nilai)) {
            btnSimpan.disabled = true;
            btnSimpan.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Menyimpan...';

            const dataNilai = {
                nim: nim,
                nama: nama,
                mataKuliah: mataKuliah,
                nilai: parseFloat(nilai),
                timestamp: new Date().toISOString()
            };

            const simpanBerhasil = await simpanData(dataNilai);

            if (simpanBerhasil) {
                // Berhasil menyimpan, redirect ke halaman data-nilai.html
                setTimeout(() => {
                    window.location.href = "data-nilai.html";
                }, 1500);
            } else {
                btnSimpan.disabled = false;
                btnSimpan.innerHTML = '<i class="fas fa-save"></i> <span>Simpan Data</span>';
            }
        }
    });
}

// Halaman Lihat Data (data-nilai.html)
if (document.getElementById("nilaiTableBody")) {
    // Panggil loadData saat DOM selesai dimuat
    document.addEventListener("DOMContentLoaded", async () => {
        // Beri jeda sebentar untuk memastikan inisialisasi Firebase/Auth selesai
        await new Promise(resolve => setTimeout(resolve, 500)); 
        loadData();
    });
}