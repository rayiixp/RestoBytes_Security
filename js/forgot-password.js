document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("forgot-form");
  const messageDiv = document.getElementById("message");
  const usernameInput = document.getElementById("username");
  const questionSelect = document.getElementById("question");
  const answerInput = document.getElementById("answer");
  const reAnswerInput = document.getElementById("re-answer");
  const toggleAnswerIcon = document.getElementById("toggle-answer");
  const toggleReAnswerIcon = document.getElementById("toggle-re-answer");

  if (toggleAnswerIcon) {
    toggleAnswerIcon.addEventListener("click", () => {
      toggleVisibility(answerInput, toggleAnswerIcon);
    });
  }

  if (toggleReAnswerIcon) {
    toggleReAnswerIcon.addEventListener("click", () => {
      toggleVisibility(reAnswerInput, toggleReAnswerIcon);
    });
  }

  function toggleVisibility(input, icon) {
    if (input.type === "password") {
      input.type = "text";
      icon.src = "images/eye-slash.svg";
      icon.alt = "Hide answer";
    } else {
      input.type = "password";
      icon.src = "images/eye.svg";
      icon.alt = "Show answer";
    }
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const formData = new FormData(form);

    fetch('php/forgot-password.php', {
      method: 'POST',
      body: formData,
    })
      .then((resp) => resp.json())
      .then((data) => {
        if (data.success) {
          // Optional: keep for UX continuity; backend uses server session
          sessionStorage.setItem('reset_user', usernameInput.value.trim());
          window.location.href = 'change-password.html?from=forgot';
        } else {
          messageDiv.textContent = data.message;
          messageDiv.style.color = "red";
        }
      })
      .catch((err) => {
        console.error('Forgot password error:', err);
        messageDiv.textContent = "An error occurred. Please try again.";
        messageDiv.style.color = "red";
      });
  });

  function validateForm() {
    let isValid = true;

    // Clear previous errors
    document.getElementById("username-error").textContent = "";
    document.getElementById("question-error").textContent = "";
    document.getElementById("answer-error").textContent = "";
    document.getElementById("reanswer-error").textContent = "";
    messageDiv.textContent = "";

    if (usernameInput.value.trim() === "") {
      document.getElementById("username-error").textContent = "Username is required";
      isValid = false;
    }
    if (questionSelect.value === "") {
      document.getElementById("question-error").textContent = "Please select a question";
      isValid = false;
    }
    if (answerInput.value.trim() === "") {
      document.getElementById("answer-error").textContent = "Answer is required";
      isValid = false;
    }
    if (reAnswerInput.value.trim() === "") {
      document.getElementById("reanswer-error").textContent = "Please re-enter your answer";
      isValid = false;
    }

    if (isValid && (answerInput.value.trim() !== reAnswerInput.value.trim())) {
        document.getElementById("reanswer-error").textContent = "Answers do not match";
        isValid = false;
    }

    return isValid;
  }
});
