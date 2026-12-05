
document.addEventListener("DOMContentLoaded", () => {
  const login = document.querySelector("#loginForm");
  const register = document.querySelector("#registerForm");

  async function submit(form, url) {
    const data = Object.fromEntries(new FormData(form).entries());
    const msg = form.querySelector(".form-message");
    msg.textContent = "Please wait...";

    try {
      const result = await api(url, {
        method: "POST",
        body: JSON.stringify(data)
      });

      if (url === "/api/auth/login" && result.user?.role === "admin") {
        location.href = "/admin";
      } else {
        location.href = "index.html";
      }
    } catch (e) {
      msg.textContent = e.message;
    }
  }

  login?.addEventListener("submit", e => {
    e.preventDefault();
    submit(login, "/api/auth/login");
  });

  register?.addEventListener("submit", e => {
    e.preventDefault();
    submit(register, "/api/auth/register");
  });
});
