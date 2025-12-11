document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("forgot-form-id");
  const messageDiv = document.getElementById("message");
  const idNumberInput = document.getElementById("id_number");
  
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    
    // Clear previous errors
    document.getElementById("id_number-error").textContent = "";
    messageDiv.textContent = "";
    
    if (idNumberInput.value.trim() === "") {
      document.getElementById("id_number-error").textContent = "ID Number is required";
      return;
    }
    
    const formData = new FormData(form);
    
    fetch('php/check_id.php', {
      method: 'POST',
      body: formData,
    })
      .then((resp) => resp.json())
      .then((data) => {
        if (data.success) {
          // Redirect to questions page with ID in query string
          window.location.href = `forgot-password-questions.html?id_number=${encodeURIComponent(idNumberInput.value.trim())}`;
        } else {
          messageDiv.textContent = data.message;
          messageDiv.style.color = "red";
        }
      })
      .catch((err) => {
        console.error('Check ID error:', err);
        messageDiv.textContent = "An error occurred. Please try again.";
        messageDiv.style.color = "red";
      });
  });
});
