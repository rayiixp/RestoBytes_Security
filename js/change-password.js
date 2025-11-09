document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("change-password-form");
  const newPasswordInput = document.getElementById("new-password");
  const confirmPasswordInput = document.getElementById("confirm-password");
  const messageDiv = document.getElementById("message");

  // Password strength checker
  newPasswordInput.addEventListener("input", function () {
    const password = this.value;
    const strengthDiv = document.getElementById("password-strength");
    const strength = checkPasswordStrength(password);

    strengthDiv.textContent = strength.text;
    strengthDiv.className = "password-strength " + strength.class;
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const newPassword = newPasswordInput.value;
    const params = new URLSearchParams(window.location.search);
    const fromForgot = params.get('from') === 'forgot';
    let username = fromForgot ? sessionStorage.getItem('reset_user') : sessionStorage.getItem('username');

    if(!username){
      messageDiv.textContent = "User not identified for password change.";
      messageDiv.style.color = "red";
      return;
    }

    fetch('php/change_password.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `username=${encodeURIComponent(username)}&new_password=${encodeURIComponent(newPassword)}`,
    })
      .then((resp) => resp.json())
      .then((data) => {
        if (data.success) {
          messageDiv.textContent = "Successfully Change Password";
          messageDiv.style.color = "green";
          setTimeout(() => {
            window.location.href = 'login.html';
          }, 2000);
        } else {
          messageDiv.textContent = data.message;
          messageDiv.style.color = "red";
        }
      })
      .catch((err) => {
        console.error('Change password error:', err);
        messageDiv.textContent = "An error occurred. Please try again.";
        messageDiv.style.color = "red";
      });
  });

  function validateForm() {
    let isValid = true;

    // Clear previous errors
    document.getElementById("password-error").textContent = "";
    document.getElementById("confirm-error").textContent = "";
    messageDiv.textContent = "";

    if (newPasswordInput.value.trim() === "") {
      document.getElementById("password-error").textContent = "Password is required";
      isValid = false;
    } else if (newPasswordInput.value.length < 8) {
        document.getElementById("password-error").textContent = "Password must be at least 8 characters";
        isValid = false;
    }

    if (confirmPasswordInput.value.trim() === "") {
      document.getElementById("confirm-error").textContent = "Please re-enter your password";
      isValid = false;
    }

    if (isValid && (newPasswordInput.value.trim() !== confirmPasswordInput.value.trim())) {
      document.getElementById("confirm-error").textContent = "Passwords do not match";
      isValid = false;
    }

    return isValid;
  }

  function checkPasswordStrength(password) {
    let score = 0;
    if (password.length >= 8) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/\d]/.test(password)) score++;
    if (/[^a-zA-Z\d]/.test(password)) score++;

    if (score < 3) return { text: "Weak", class: "weak" };
    if (score < 5) return { text: "Medium", class: "medium" };
    return { text: "Strong", class: "strong" };
  }

  const togglePasswordIcon = document.getElementById("toggle-password");
  const toggleRePasswordIcon = document.getElementById("toggle-re-password");

  if (togglePasswordIcon) {
    togglePasswordIcon.addEventListener("click", () => {
      togglePasswordVisibility(newPasswordInput, togglePasswordIcon);
    });
  }

  if (toggleRePasswordIcon) {
    toggleRePasswordIcon.addEventListener("click", () => {
      togglePasswordVisibility(confirmPasswordInput, toggleRePasswordIcon);
    });
  }

  function togglePasswordVisibility(input, icon) {
    if (input.type === "password") {
      input.type = "text";
      icon.src = "images/eye-slash.svg";
      icon.alt = "Hide password";
    } else {
      input.type = "password";
      icon.src = "images/eye.svg";
      icon.alt = "Show password";
    }
  }
});
