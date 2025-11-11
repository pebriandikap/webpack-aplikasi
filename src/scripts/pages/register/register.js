import { registerUser } from "../../data/api.js";
import { showLoading, hideLoading } from "../../utils/index.js";

const RegisterPage = () => {
  const render = async () => `
    <section class="auth-page" aria-labelledby="register-title">
      <div class="auth-card">
        <h1 id="register-title">Daftar Akun Baru</h1>
        <form id="registerForm" class="auth-form">
          
          <div class="form-group">
            <label for="name">Nama Lengkap</label>
            <input 
              type="text" 
              id="name" 
              name="name"
              required
              minlength="3" 
              placeholder="Masukkan nama lengkap" 
              autocomplete="name"
            />
            <span class="error-message" id="name-error"></span>
          </div>

          <div class="form-group">
            <label for="email">Email</label>
            <input 
              type="email" 
              id="email" 
              name="email"
              required
              pattern="[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$"
              placeholder="Masukkan email aktif" 
              autocomplete="email"
            />
            <span class="error-message" id="email-error"></span>
          </div>

          <div class="form-group">
            <label for="password">Kata Sandi</label>
            <input 
              type="password" 
              id="password" 
              name="password"
              required
              minlength="6"
              placeholder="Masukkan kata sandi" 
              autocomplete="new-password"
            />
            <span class="error-message" id="password-error"></span>
          </div>

          <button 
            type="submit"
            class="submit-btn" 
            aria-label="Tombol untuk mendaftar akun baru">
            Daftar
          </button>
        </form>

        <p class="auth-text">
          Sudah punya akun? 
          <a href="#/login">Login di sini</a>
        </p>
      </div>
    </section>
  `;

  const afterRender = async () => {
    const form = document.querySelector("#registerForm");
    const nameInput = document.getElementById("name");
    const emailInput = document.getElementById("email");
    const passwordInput = document.getElementById("password");

    const validateForm = () => {
      let isValid = true;
      const nameError = document.getElementById("name-error");
      const emailError = document.getElementById("email-error");
      const passwordError = document.getElementById("password-error");

      // Validasi nama
      if (nameInput.value.length < 3) {
        nameError.textContent = "Nama minimal 3 karakter";
        isValid = false;
      } else {
        nameError.textContent = "";
      }

      // Validasi email
      if (!emailInput.value.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/)) {
        emailError.textContent = "Format email tidak valid";
        isValid = false;
      } else {
        emailError.textContent = "";
      }

      // Validasi password
      if (passwordInput.value.length < 6) {
        passwordError.textContent = "Password minimal 6 karakter";
        isValid = false;
      } else {
        passwordError.textContent = "";
      }

      return isValid;
    };

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      if (!validateForm()) return;

      const submitBtn = form.querySelector(".submit-btn");
      submitBtn.disabled = true;
      showLoading();

      try {
        await registerUser({
          name: nameInput.value,
          email: emailInput.value,
          password: passwordInput.value,
        });
        alert("Registrasi berhasil! Silakan login.");
        window.location.hash = "#/login";
      } catch (err) {
        alert(err.message);
      } finally {
        hideLoading();
        submitBtn.disabled = false;
      }
    });
  };

  return { render, afterRender };
};

export default RegisterPage;
