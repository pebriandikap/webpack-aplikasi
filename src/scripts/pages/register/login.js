import { loginUser } from "../../data/api.js";
import { showLoading, hideLoading } from "../../utils/index.js";
import { updateAuthLinks } from "../app.js";

const LoginPage = () => {
  const render = async () => `
    <section class="auth-page" aria-labelledby="login-title">
      <div class="auth-card">
        <h1 id="login-title">Login</h1>
        <form id="login-form" class="auth-form">
          <div class="form-group">
            <label for="email">Email</label>
            <input 
              type="email" 
              id="email" 
              name="email"
              required 
              minlength="5"
              pattern="[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$"
              placeholder="Masukkan email kamu" 
              autocomplete="username"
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
              autocomplete="current-password"
            />
            <span class="error-message" id="password-error"></span>
          </div>

          <button type="submit" class="submit-btn" aria-label="Tombol untuk masuk ke akun">Login</button>
        </form>

        <p class="auth-text">
          Belum punya akun? 
          <a href="#/register">Daftar di sini</a>
        </p>
      </div>
    </section>
  `;

  const afterRender = () => {
    const form = document.getElementById("login-form");
    const emailInput = document.getElementById("email");
    const passwordInput = document.getElementById("password");

    const validateForm = () => {
      let isValid = true;
      const emailError = document.getElementById("email-error");
      const passwordError = document.getElementById("password-error");

      if (!emailInput.value.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/)) {
        emailError.textContent = "Format email tidak valid";
        isValid = false;
      } else {
        emailError.textContent = "";
      }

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
        await loginUser({
          email: emailInput.value,
          password: passwordInput.value,
        });
        alert("Login berhasil!");
        updateAuthLinks();
        window.location.hash = "/";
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

export default LoginPage;

