document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("change-password-form");
    const newPasswordInput = document.getElementById("new-password");
    const confirmPasswordInput = document.getElementById("confirm-password");
    const passwordStrengthDiv = document.getElementById("password-strength");
    const messageDiv = document.getElementById("message");

    newPasswordInput.addEventListener("input", () => {
        validateNewPassword();
        const strength = checkPasswordStrength(newPasswordInput.value);
        passwordStrengthDiv.textContent = strength.text;
        passwordStrengthDiv.className = "password-strength " + strength.class;
    });

    confirmPasswordInput.addEventListener("input", validateConfirmPassword);

    form.addEventListener("submit", (e) => {
        e.preventDefault();

        if (validateNewPassword() && validateConfirmPassword()) {
            const submitButton = form.querySelector('button[type="submit"]');
            const originalButtonText = submitButton.textContent;
            submitButton.disabled = true;
            submitButton.textContent = 'Changing...';

            const formData = new FormData(form);

            fetch('php/change-password.php', {
                method: 'POST',
                body: formData
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    messageDiv.textContent = data.message;
                    messageDiv.style.color = "green";
                    form.reset();
                } else {
                    messageDiv.textContent = data.message;
                    message.style.color = "crimson";
                }
            })
            .catch(error => {
                console.error('Error:', error);
                messageDiv.textContent = "An error occurred. Please try again.";
                messageDiv.style.color = "crimson";
            })
            .finally(() => {
                submitButton.disabled = false;
                submitButton.textContent = originalButtonText;
            });
        }
    });

    function validateNewPassword() {
        const password = newPasswordInput.value;
        const errorElement = document.getElementById("password-error");
        if (password.length < 8) {
            errorElement.textContent = "Password must be at least 8 characters long.";
            return false;
        }
        errorElement.textContent = "";
        return true;
    }

    function validateConfirmPassword() {
        const confirmPassword = confirmPasswordInput.value;
        const errorElement = document.getElementById("confirm-error");
        if (confirmPassword !== newPasswordInput.value) {
            errorElement.textContent = "Passwords do not match.";
            return false;
        }
        errorElement.textContent = "";
        return true;
    }

    function checkPasswordStrength(password) {
        const hasLetters = /[a-zA-Z]/.test(password);
        const hasNumbers = /\d/.test(password);
        const hasSymbols = /[^a-zA-Z\d]/.test(password);

        if (password.length === 0) {
            return { text: "", class: "" };
        }
        if (hasLetters && hasNumbers && hasSymbols) {
            return { text: "Strong", class: "strong" };
        }
        if (hasLetters && hasNumbers) {
            return { text: "Medium", class: "medium" };
        }
        if (hasLetters) {
            return { text: "Weak", class: "weak" };
        }
        return { text: "Weak", class: "weak" };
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
