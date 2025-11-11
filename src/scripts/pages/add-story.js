import { addNewStory } from "../data/api.js";
import "../../styles/styles.css";

const AddStoryPage = () => {
  let selectedLat = null;
  let selectedLng = null;
  let mediaStream = null;

  const render = async () => `
    <section class="container" aria-labelledby="add-story-title">
      <h1 id="add-story-title">Tambah Story Baru</h1>

      <form id="addStoryForm" class="auth-form" aria-describedby="form-desc">
        <p id="form-desc">Isi deskripsi, unggah foto, dan pilih lokasi di peta untuk membagikan ceritamu.</p>

        <div class="form-group">
          <label for="description">Deskripsi</label>
          <textarea 
            id="description" 
            name="description" 
            required 
            placeholder="Tulis ceritamu di sini..." 
            aria-required="true">
          </textarea>
        </div>

        <div class="form-group">
          <label for="photo">Upload Foto</label>
          <input 
            type="file" 
            id="photo" 
            name="photo"
            accept="image/*" 
            required 
            aria-required="true"
          />
        </div>

        <fieldset class="camera-section">
          <legend>Atau Ambil Foto dengan Kamera</legend>
          <button type="button" id="openCameraBtn" aria-label="Buka kamera untuk mengambil foto">Buka Kamera</button>
          <video 
            id="cameraPreview" 
            autoplay 
            playsinline 
            aria-label="Pratinjau kamera"
            style="display:none; width:100%; border-radius:8px;"
          ></video>
          <canvas id="photoCanvas" style="display:none;"></canvas>
          <button type="button" id="captureBtn" style="display:none;">Ambil Foto</button>
          <button type="button" id="closeCameraBtn" style="display:none;">Tutup Kamera</button>
        </fieldset>

        <div class="form-group">
          <h2 id="mapLabel">Pilih Lokasi di Peta</h2>
          <div 
            id="selectMap" 
            role="application" 
            aria-labelledby="mapLabel"
            aria-label="Peta interaktif untuk memilih lokasi"
            style="height: 300px; border: 1px solid #ccc; border-radius: 8px;">
          </div>
          <p id="coordsInfo">Belum ada lokasi yang dipilih.</p>
        </div>


        <button type="submit" aria-label="Kirim story baru">Kirim Story</button>
        <div 
          id="loader" 
          class="loader" 
          role="status" 
          aria-live="polite" 
          style="display:none;">
        </div>
      </form>
    </section>
  `;

  const afterRender = async () => {
    // 🔹 Utility toast
    const showToast = (msg, type = "info") => {
      const toast = document.createElement("div");
      toast.className = `toast ${type}`;
      toast.textContent = msg;
      document.body.appendChild(toast);
      setTimeout(() => toast.remove(), 3000);
    };

    // 🔹 Kamera
    const openCameraBtn = document.getElementById("openCameraBtn");
    const closeCameraBtn = document.getElementById("closeCameraBtn");
    const captureBtn = document.getElementById("captureBtn");
    const video = document.getElementById("cameraPreview");
    const canvas = document.getElementById("photoCanvas");
    const photoInput = document.getElementById("photo");

    openCameraBtn.addEventListener("click", async () => {
      try {
        mediaStream = await navigator.mediaDevices.getUserMedia({
          video: true,
        });
        video.srcObject = mediaStream;
        video.style.display = "block";
        captureBtn.style.display = "inline-block";
        closeCameraBtn.style.display = "inline-block";
        openCameraBtn.style.display = "none";
        showToast("Kamera dibuka", "info");
      } catch (err) {
        console.error(err);
        showToast("Gagal mengakses kamera", "error");
      }
    });

    captureBtn.addEventListener("click", () => {
      const context = canvas.getContext("2d");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      context.drawImage(video, 0, 0, canvas.width, canvas.height);

      canvas.toBlob((blob) => {
        const file = new File([blob], "captured-photo.jpg", {
          type: "image/jpeg",
        });
        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(file);
        photoInput.files = dataTransfer.files;
        showToast("Foto berhasil diambil!", "success");
      }, "image/jpeg");

      video.style.display = "none";
      captureBtn.style.display = "none";
    });

    closeCameraBtn.addEventListener("click", () => {
      if (mediaStream) {
        mediaStream.getTracks().forEach((track) => track.stop());
        mediaStream = null;
        showToast("Kamera ditutup", "info");
      }
      video.style.display = "none";
      captureBtn.style.display = "none";
      closeCameraBtn.style.display = "none";
      openCameraBtn.style.display = "inline-block";
    });

    // 🔹 Peta
    const map = L.map("selectMap").setView([-6.2, 106.816666], 5);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png").addTo(
      map
    );

    let marker = null;
    map.on("click", (e) => {
      selectedLat = e.latlng.lat;
      selectedLng = e.latlng.lng;
      if (marker) map.removeLayer(marker);
      marker = L.marker([selectedLat, selectedLng]).addTo(map);
      document.getElementById(
        "coordsInfo"
      ).textContent = `Lokasi: ${selectedLat.toFixed(4)}, ${selectedLng.toFixed(
        4
      )}`;
    });

    // 🔹 Submit Form
    const form = document.getElementById("addStoryForm");
    const loader = document.getElementById("loader");

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const description = document.getElementById("description").value.trim();
      const photo = document.getElementById("photo").files[0];

      if (!description) return showToast("Deskripsi harus diisi!", "error");
      if (!photo)
        return showToast("Ambil atau pilih foto terlebih dahulu!", "error");
      if (!selectedLat || !selectedLng)
        return showToast("Pilih lokasi di peta!", "error");

      loader.style.display = "block";

      try {
        await addNewStory({
          description,
          photo,
          lat: selectedLat,
          lon: selectedLng,
        });

        showToast("Story berhasil dikirim!", "success");
        form.reset();
        window.location.hash = "#/map";
      } catch (error) {
        console.error(error);
        showToast("Gagal menambah story: " + error.message, "error");
      } finally {
        loader.style.display = "none";
      }
    });
  };

  return { render, afterRender };
};

export default AddStoryPage;
