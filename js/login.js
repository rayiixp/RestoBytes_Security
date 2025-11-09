document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("login-form")
  const usernameInput = document.getElementById("username")
  const passwordInput = document.getElementById("password")
  const loginBtn = document.getElementById("login-btn")
  const forgotPasswordText = document.getElementById("forgot-password-text")
  const registerLink = document.getElementById("register-link")
  const lockoutTimer = document.getElementById("lockout-timer")
  const timerSpan = document.getElementById("timer")

  let failedAttempts = Number.parseInt(sessionStorage.getItem("failedAttempts") || "0")
  let lockoutEndTime = Number.parseInt(sessionStorage.getItem("lockoutEndTime") || "0")

  // Check if currently locked out
  checkLockoutStatus()

  // Show forgot password link after 2 failed attempts
  if (failedAttempts >= 2) {
    forgotPasswordText.style.display = "inline"
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault()

    if (isLockedOut()) {
      return
    }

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
          sessionStorage.removeItem("failedAttempts")
          sessionStorage.removeItem("lockoutEndTime")
          sessionStorage.setItem("isLoggedIn", "true")
          sessionStorage.setItem("username", username)

          // Redirect to index or dashboard
          window.location.href = 'index.html'
        } else {
          // Handle server-provided info (failedAttempts, lockout)
          failedAttempts++
          sessionStorage.setItem("failedAttempts", failedAttempts)

          if (failedAttempts >= 2) {
            forgotPasswordText.style.display = "inline"
          }

          let lockoutDuration = 0;
          if (failedAttempts % 3 === 0) {
              if (failedAttempts / 3 === 1) lockoutDuration = 15;
              else if (failedAttempts / 3 === 2) lockoutDuration = 30;
              else if (failedAttempts / 3 >= 3) lockoutDuration = 60;
          }

          if (lockoutDuration > 0) {
              setLockout(lockoutDuration);
          }

          const msg = data && data.message ? data.message : 'Invalid username or password'
          document.getElementById("username-error").textContent = msg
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

  function setLockout(seconds) {
    lockoutEndTime = Date.now() + seconds * 1000
    sessionStorage.setItem("lockoutEndTime", lockoutEndTime)
    startLockoutTimer()
  }

  function startLockoutTimer() {
    lockoutTimer.style.display = "block"
    loginBtn.disabled = true
    const registerLinkDiv = document.getElementById('register-link-div');
    if(registerLinkDiv) registerLinkDiv.style.pointerEvents = "none";
    if(registerLinkDiv) registerLinkDiv.style.opacity = "0.5";

    const interval = setInterval(() => {
      const remaining = Math.ceil((lockoutEndTime - Date.now()) / 1000)

      if (remaining <= 0) {
        clearInterval(interval)
        lockoutTimer.style.display = "none"
        loginBtn.disabled = false
        if(registerLinkDiv) registerLinkDiv.style.pointerEvents = "auto";
        if(registerLinkDiv) registerLinkDiv.style.opacity = "1";
        sessionStorage.removeItem("lockoutEndTime")
      } else {
        timerSpan.textContent = remaining
      }
    }, 1000)
  }

  function checkLockoutStatus() {
    if (lockoutEndTime > Date.now()) {
      startLockoutTimer()
    }
  }

  function isLockedOut() {
    return lockoutEndTime > Date.now()
  }

  // Disable back button
  history.pushState(null, null, location.href)
  window.onpopstate = () => {
    history.go(1)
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
