import routes from "../routes/routes";
import { getActiveRoute } from "../routes/url-parser";
import NotificationHelper from "../utils/notification-helper.js";

class App {
  #content = null;
  #drawerButton = null;
  #navigationDrawer = null;

  constructor({ navigationDrawer, drawerButton, content }) {
    this.#content = content;
    this.#drawerButton = drawerButton;
    this.#navigationDrawer = navigationDrawer;
    this._setupDrawer();
  }

  _setupDrawer() {
    this.#drawerButton.addEventListener("click", () => {
      const isOpen = this.#navigationDrawer.classList.toggle("open");
      this.#drawerButton.setAttribute("aria-expanded", isOpen);
    });

    document.body.addEventListener("click", (event) => {
      if (
        !this.#navigationDrawer.contains(event.target) &&
        !this.#drawerButton.contains(event.target)
      ) {
        this.#navigationDrawer.classList.remove("open");
        this.#drawerButton.setAttribute("aria-expanded", "false");
      }

      this.#navigationDrawer.querySelectorAll("a").forEach((link) => {
        if (link.contains(event.target)) {
          this.#navigationDrawer.classList.remove("open");
          this.#drawerButton.setAttribute("aria-expanded", "false");
        }
      });
    });
  }

  async renderPage() {
    const url = getActiveRoute();
    const page = routes[url];
    const mainContent = this.#content;

    if (document.startViewTransition) {
      document.startViewTransition(async () => {
        mainContent.innerHTML = await page.render();
        await page.afterRender();
      });
    } else {
      mainContent.innerHTML = await page.render();
      await page.afterRender();
    }
  }
}

// ✅ fungsi updateAuthLinks diperbarui agar tombol 🔔 selalu ditambahkan ulang
export function updateAuthLinks() {
  const navList = document.querySelector(".nav-list");
  if (!navList) return;

  navList.innerHTML = `
    <li><a href="#/">Home</a></li>
    <li><a href="#/map">Map</a></li>
    <li><a href="#/about">About</a></li>
  `;

  const token = localStorage.getItem("authToken");
  if (token) {
    navList.innerHTML += `
      <li><a href="#/add-story">Tambah Story</a></li>
    `;
    const logoutBtn = document.createElement("button");
    logoutBtn.textContent = "Logout";
    logoutBtn.onclick = () => {
      localStorage.removeItem("authToken");
      alert("Berhasil logout");
      window.location.hash = "#/login";
      updateAuthLinks();
    };
    navList.appendChild(logoutBtn);
  } else {
    navList.innerHTML += `
      <li><a href="#/login">Login</a></li>
      <li><a href="#/register">Register</a></li>
    `;
  }

  // 🟩 tambahkan tombol notifikasi SETIAP KALI navbar diperbarui
  const notifItem = document.createElement("li");
  notifItem.innerHTML = `
    <button id="notif-toggle" class="notif-btn" aria-label="Toggle Notifikasi">
      🔔 Aktifkan Notifikasi
    </button>
  `;
  navList.appendChild(notifItem);
}

document.addEventListener("DOMContentLoaded", () => {
  updateAuthLinks();

  // 🟩 Registrasi Service Worker
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', async () => {
      try {
        const registration = await navigator.serviceWorker.register('/service-worker.js');
        console.log('✅ Service Worker terdaftar:', registration);

      } catch (error) {
        console.error('❌ Gagal mendaftarkan Service Worker:', error);
      }
    });
  }


  // 🟩 Event toggle notifikasi
  document.body.addEventListener("click", async (e) => {
    if (e.target.id === "notif-toggle") {
      const reg = await navigator.serviceWorker.ready;
      const existingSub = await reg.pushManager.getSubscription();

      // Jika belum aktif → aktifkan
      if (!existingSub) {
        const granted = await NotificationHelper.requestPermission();
        if (granted) {
          await NotificationHelper.subscribeUserToPush();
          e.target.textContent = "🔕 Nonaktifkan Notifikasi";
          alert("Push Notification diaktifkan!");
        } else {
          alert("Izin notifikasi ditolak.");
        }
        return;
      }

      // Jika sudah aktif → nonaktifkan
      await existingSub.unsubscribe();
      e.target.textContent = "🔔 Aktifkan Notifikasi";
      alert("Push Notification dimatikan.");
    }
  });

    let deferredPrompt;
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredPrompt = e;
      const installBtn = document.createElement('button');
      installBtn.textContent = '⬇️ Instal Aplikasi';
      installBtn.classList.add('install-btn');
      document.body.appendChild(installBtn);

      installBtn.addEventListener('click', async () => {
        installBtn.style.display = 'none';
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === 'accepted') {
          console.log('✅ User accepted install prompt');
        } else {
          console.log('❌ User dismissed install prompt');
        }
        deferredPrompt = null;
      });
    });

});

export default App;
