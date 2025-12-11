// Function to fetch user data by ID
async function fetchUserData(userId) {
    try {
        const response = await fetch('php/get_user_by_id.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: `user_id=${encodeURIComponent(userId)}`
        });
        
        if (!response.ok) {
            throw new Error('Failed to fetch user data');
        }
        
        const data = await response.json();
        if (data.success) {
            return data.user;
        } else {
            throw new Error(data.message || 'Failed to fetch user data');
        }
    } catch (error) {
        console.error('Error fetching user data:', error);
        return null;
    }
}

document.addEventListener("DOMContentLoaded", async () => {
    const form = document.getElementById("change-password-form");
    const newPasswordInput = document.getElementById("new-password");
    const confirmPasswordInput = document.getElementById("confirm-password");
    const passwordStrengthDiv = document.getElementById("password-strength");
    const messageDiv = document.getElementById("message");
    const resetUserIdInput = document.getElementById("reset-user-id");
    const usernameInput = document.getElementById("username");
    const displayUsername = document.getElementById("display-username");
    const displayIdNumber = document.getElementById("display-id-number");

    // Check if we came from forgot password flow
    const urlParams = new URLSearchParams(window.location.search);
    const fromForgot = urlParams.get('from') === 'forgot';

    if (fromForgot) {
        // Verify the reset session
        try {
            const response = await fetch('php/check_reset_session.php');
            const data = await response.json();
            
            if (data.valid) {
                resetUserIdInput.value = data.user_id;
                
                // Fetch and display user data
                const userData = await fetchUserData(data.user_id);
                if (userData) {
                    if (userData.username && usernameInput && displayUsername) {
                        usernameInput.value = userData.username;
                        displayUsername.textContent = userData.username;
                    }
                    if (userData.id_no && displayIdNumber) {
                        displayIdNumber.textContent = userData.id_no;
                    }
                }
            } else {
                window.location.href = 'forgot-password-id.html';
            }
        } catch (error) {
            console.error('Error:', error);
            window.location.href = 'forgot-password-id.html';
        }
    }

    // Password strength checker
    function checkPasswordStrength(password) {
        if (!password) return { text: '', class: '', lengthValid: false };
        
        const isLengthValid = password.length >= 8;
        
        let strength = { 
            text: 'Weak', 
            class: 'weak', 
            lengthValid: isLengthValid,
            lengthText: isLengthValid ? '' : 'Password must be at least 8 characters long'
        };
        
        if (password.length === 0) {
            return { text: '', class: '', lengthValid: false, lengthText: '' };
        }
        
        if (!isLengthValid) {
            return strength;
        }
        
        const hasLetters = /[a-zA-Z]/.test(password);
        const hasNumbers = /\d/.test(password);
        const hasSymbols = /[^a-zA-Z\d]/.test(password);
        
        if (hasLetters && hasNumbers && hasSymbols) {
            strength.text = 'Strong';
            strength.class = 'strong';
        } else if ((hasLetters && hasNumbers) || (hasLetters && hasSymbols) || (hasNumbers && hasSymbols)) {
            strength.text = 'Medium';
            strength.class = 'medium';
        }
        
        return strength;
    }

    // Toggle password visibility
    function togglePasswordVisibility(input, icon) {
        if (input.type === 'password') {
            input.type = 'text';
            icon.src = 'images/eye-slash.svg';
            icon.alt = 'Hide password';
        } else {
            input.type = 'password';
            icon.src = 'images/eye.svg';
            icon.alt = 'Show password';
        }
    }

    // Event listeners for show/hide password
    const togglePasswordIcon = document.getElementById('toggle-password');
    const toggleRePasswordIcon = document.getElementById('toggle-re-password');

    if (togglePasswordIcon) {
        togglePasswordIcon.addEventListener('click', () => {
            togglePasswordVisibility(newPasswordInput, togglePasswordIcon);
        });
    }

    if (toggleRePasswordIcon) {
        toggleRePasswordIcon.addEventListener('click', () => {
            togglePasswordVisibility(confirmPasswordInput, toggleRePasswordIcon);
        });
    }

    // Function to validate if passwords match
    function validatePasswordsMatch() {
        const confirmError = document.getElementById('confirm-error');
        if (newPasswordInput.value && confirmPasswordInput.value && 
            newPasswordInput.value !== confirmPasswordInput.value) {
            confirmError.textContent = 'Passwords do not match';
            confirmError.style.display = 'block';
            return false;
        } else {
            confirmError.textContent = '';
            confirmError.style.display = 'none';
            return true;
        }
    }

    // Update password strength indicator
    newPasswordInput.addEventListener('input', function() {
        const strength = checkPasswordStrength(this.value);
        const strengthText = strength.text ? `<div class="strength-text ${strength.class}">${strength.text}</div>` : '';
        const lengthText = strength.lengthText ? `<div class="length-requirement">${strength.lengthText}</div>` : '';
        passwordStrengthDiv.innerHTML = strengthText + lengthText;
        
        // Validate password
        validateField(this);
        
        // Validate password match when password changes
        validatePasswordsMatch();
    });

    // Validate password match on confirm password input
    confirmPasswordInput.addEventListener('input', validatePasswordsMatch);

    // Form submission
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        messageDiv.textContent = '';
        messageDiv.className = 'message';

        // Basic validation
        if (newPasswordInput.value.length < 8) {
            showError('Password must be at least 8 characters long', 'password-error');
            return;
        }

        if (newPasswordInput.value !== confirmPasswordInput.value) {
            showError('Passwords do not match', 'confirm-error');
            return;
        }

        // If we're in forgot password flow, make sure we have a valid user ID
        if (fromForgot && !resetUserIdInput.value) {
            showError('Session expired. Please try again.', 'message');
            return;
        }

        const formData = new FormData(form);
        const submitButton = form.querySelector('button[type="submit"]');
        const originalButtonText = submitButton.textContent;
        
        submitButton.disabled = true;
        submitButton.textContent = 'Changing...';

        fetch('php/change-password.php', {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                showSuccess(data.message || 'Password changed successfully!');
                // Clear form and redirect after a short delay
                form.reset();
                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 1500);
            } else {
                throw new Error(data.message || 'Failed to change password');
            }
        })
        .catch(error => {
            showError(error.message || 'An error occurred. Please try again.', 'message');
        })
        .finally(() => {
            submitButton.disabled = false;
            submitButton.textContent = originalButtonText;
        });
    });

    function showError(message, elementId = 'message') {
        const element = document.getElementById(elementId) || messageDiv;
        element.textContent = message;
        element.style.color = '#ff4d4d';
        element.style.display = 'block';
    }

    function showSuccess(message) {
        messageDiv.textContent = message;
        messageDiv.style.color = '#4CAF50';
        messageDiv.style.display = 'block';
    }
});