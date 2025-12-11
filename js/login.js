document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("login-form")
  const usernameInput = document.getElementById("username")
  const passwordInput = document.getElementById("password")
  const loginBtn = document.getElementById("login-btn")
  const forgotPasswordText = document.getElementById("forgot-password-text")
  const registerLink = document.getElementById("register-link")
  const lockoutTimer = document.getElementById("lockout-timer")
  const timerSpan = document.getElementById("timer")

  // Auto-save functionality for login form
  const LOGIN_STORAGE_KEY = "login_form_data";

  function saveLoginData() {
    const loginData = {
      username: usernameInput.value
      // Note: We don't save password for security reasons
    };
    localStorage.setItem(LOGIN_STORAGE_KEY, JSON.stringify(loginData));
  }

  function loadLoginData() {
    const savedData = localStorage.getItem(LOGIN_STORAGE_KEY);
    if (savedData) {
      try {
        const loginData = JSON.parse(savedData);
        if (loginData.username) {
          usernameInput.value = loginData.username;
        }
      } catch (error) {
        console.error('Error loading saved login data:', error);
      }
    }
  }

  function clearLoginData() {
    localStorage.removeItem(LOGIN_STORAGE_KEY);
  }

  // Load saved username on page load
  loadLoginData();

  // Auto-save username when typing
  usernameInput.addEventListener("input", saveLoginData);

  let failedAttempts = Number.parseInt(sessionStorage.getItem("failedAttempts") || "0")
  const cooldown = { active: false, remaining: 0, intervalId: null }

  // No persisted lockout; simple in-page countdown
  checkServerLockout()

  // Show forgot password link after 2 failed attempts
  if (failedAttempts >= 2) {
    forgotPasswordText.style.display = "inline"
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault()

    if (cooldown.active) { renderLockout(); return }

    // Client-side validation before sending to server
    if (!clientValidate()) {
      return
    }

    const username = usernameInput.value.trim()
    const password = passwordInput.value

    // Send credentials to server
    fetch('php/login.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`,
      credentials: 'same-origin'
    })
      .then((resp) => resp.json())
      .then((data) => {
        if (data && data.success) {
          // Successful login
          clearLoginData() // Clear saved login data on successful login
          sessionStorage.removeItem("failedAttempts")
          sessionStorage.removeItem("lockoutEndTime")
          sessionStorage.setItem("isLoggedIn", "true")
          sessionStorage.setItem("username", username)

          // Redirect to dashboard after successful login
          window.location.href = 'dashboard.html'
        } else {
          // Handle server-provided info (failedAttempts, lockout)
          failedAttempts++
          sessionStorage.setItem("failedAttempts", failedAttempts)

          if (failedAttempts >= 2) {
            forgotPasswordText.style.display = "inline"
          }

          let lockoutDuration = 0;
          // If server tells us seconds, honor it for precise start value
          if (typeof data.lockout_remaining === 'number' && data.lockout_remaining > 0) {
              lockoutDuration = Math.ceil(data.lockout_remaining);
          } else if (typeof data.lockout_seconds === 'number' && data.lockout_seconds > 0) {
              lockoutDuration = Math.ceil(data.lockout_seconds);
          } else if (failedAttempts % 3 === 0) {
              if (failedAttempts / 3 === 1) lockoutDuration = 15;
              else if (failedAttempts / 3 === 2) lockoutDuration = 30;
              else if (failedAttempts / 3 >= 3) lockoutDuration = 60;
          }

          if (lockoutDuration > 0) {
              beginLockout(lockoutDuration)
          }

          // Clear previous errors
          document.getElementById("username-error").textContent = ''
          document.getElementById("password-error").textContent = ''
          
          // Show appropriate error message based on error type
          if (data.error_type === 'invalid_username') {
            document.getElementById("username-error").textContent = data.message;
          } else if (data.error_type === 'invalid_password') {
            document.getElementById("password-error").textContent = data.message;
          } else {
            // Fallback for generic errors
            const msg = data && data.message ? data.message : 'Invalid username or password';
            document.getElementById("username-error").textContent = msg;
          }
        }
      })
      .catch((err) => {
        console.error('Login error:', err)
        document.getElementById("username-error").textContent = 'Network or server error'
      })
  })

  // Client-side validation rules
  function clientValidate() {
    let ok = true
    const u = usernameInput.value.trim()
    const p = passwordInput.value

    if (!u) {
      document.getElementById("username-error").textContent = 'Username is required'
      ok = false
    } else {
      document.getElementById("username-error").textContent = ''
    }

    if (!p) {
      document.getElementById("password-error").textContent = 'Password is required'
      ok = false
    } else {
      document.getElementById("password-error").textContent = ''
    }

    return ok
  }

  function beginLockout(seconds) {
    // Stop any existing countdown
    if (cooldown.intervalId) { clearInterval(cooldown.intervalId); cooldown.intervalId = null }
    cooldown.active = true
    cooldown.remaining = Math.max(1, Math.round(seconds))
    
    // Disable back button when lockout begins
    disableBackButton()
    
    renderLockout()
    cooldown.intervalId = setInterval(() => {
      cooldown.remaining -= 1
      if (cooldown.remaining <= 0) {
        clearInterval(cooldown.intervalId)
        cooldown.intervalId = null
        endLockout()
      } else {
        renderLockout()
      }
    }, 1000)
  }

  function renderLockout() {
    lockoutTimer.style.display = "block"
    timerSpan.textContent = cooldown.remaining
    loginBtn.disabled = true
    const registerLinkDiv = document.getElementById('register-link-div');
    if(registerLinkDiv) registerLinkDiv.style.pointerEvents = "none";
    if(registerLinkDiv) registerLinkDiv.style.opacity = "0.5";
  }

  function endLockout() {
    cooldown.active = false
    cooldown.remaining = 0
    lockoutTimer.style.display = "none"
    loginBtn.disabled = false
    const registerLinkDiv = document.getElementById('register-link-div');
    if(registerLinkDiv) registerLinkDiv.style.pointerEvents = "auto";
    if(registerLinkDiv) registerLinkDiv.style.opacity = "1";
  }

  function checkServerLockout() {
    fetch('php/lockout_status.php', { method: 'POST', credentials: 'same-origin' })
      .then(r => r.json())
      .then(data => {
        if (data && typeof data.lockout_remaining === 'number' && data.lockout_remaining > 0) {
          beginLockout(Math.ceil(data.lockout_remaining))
        }
      })
      .catch(() => {})
  }

  // Function to disable back button
  function disableBackButton() {
    history.pushState(null, null, location.href)
    window.onpopstate = () => {
      history.go(1)
    }
  }
  
  // Disable back button on page load if we're in a lockout
  if (cooldown.active) {
    disableBackButton()
  }
  const togglePasswordIcon = document.getElementById("toggle-password");

  if (togglePasswordIcon) {
    togglePasswordIcon.addEventListener("click", () => {
      if (passwordInput.type === "password") {
        passwordInput.type = "text";
        togglePasswordIcon.src = "images/eye-slash.svg";
        togglePasswordIcon.alt = "Hide password";
      } else {
        passwordInput.type = "password";
        togglePasswordIcon.src = "images/eye.svg";
        togglePasswordIcon.alt = "Show password";
      }
    });
  }
})
