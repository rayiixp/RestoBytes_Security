// Function to fetch user data by ID number
async function fetchUserData(idNumber) {
    try {
        const response = await fetch('php/get_user_data.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: `id_number=${encodeURIComponent(idNumber)}`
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

// Function to validate a single answer
async function validateAnswer(questionNumber, answer) {
    const idNumber = document.getElementById("id_number").value;
    if (!idNumber || !answer) return null;
    
    try {
        const formData = new FormData();
        formData.append('id_number', idNumber);
        formData.append('question_number', questionNumber);
        formData.append('answer', answer);
        
        const response = await fetch('php/validate-answer.php', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        return data.correct;
    } catch (error) {
        console.error('Validation error:', error);
        return null;
    }
}

// Function to update UI based on validation result
function updateValidationUI(fieldId, isValid) {
    const errorElement = document.getElementById(`${fieldId}-error`);
    const inputElement = document.getElementById(fieldId);
    
    if (isValid === null) {
        errorElement.textContent = '';
        inputElement.classList.remove('valid', 'invalid');
        return;
    }
    
    if (isValid) {
        errorElement.textContent = '✓ Correct';
        errorElement.style.color = '#4CAF50';
        inputElement.classList.add('valid');
        inputElement.classList.remove('invalid');
    } else {
        errorElement.textContent = '✗ Incorrect answer';
        errorElement.style.color = '#f44336';
        inputElement.classList.add('invalid');
        inputElement.classList.remove('valid');
    }
}

document.addEventListener("DOMContentLoaded", async () => {
    const form = document.getElementById("forgot-form-questions");
    const messageDiv = document.getElementById("message");
    
    // Get ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    const idNumber = urlParams.get('id_number');
    
    if (idNumber) {
        // Set the ID in the hidden field
        const idNumberInput = document.getElementById("id_number");
        if (idNumberInput) {
            idNumberInput.value = idNumber;
            
            // Display the ID number
            const displayIdNumber = document.getElementById('display-id-number');
            if (displayIdNumber) {
                displayIdNumber.textContent = idNumber;
            }
            
            // Fetch and display username
            try {
                const userData = await fetchUserData(idNumber);
                const usernameInput = document.getElementById('username');
                const displayUsername = document.getElementById('display-username');
                
                if (userData && userData.username) {
                    if (usernameInput) usernameInput.value = userData.username;
                    if (displayUsername) displayUsername.textContent = userData.username;
                }
            } catch (error) {
                console.error('Error loading user data:', error);
            }
        }
    } else {
        // Redirect back if no ID
        window.location.href = 'forgot-password-id.html';
        return;
    }

    // Toggle password visibility for all answer fields and add input validation
    document.querySelectorAll('.show-password').forEach(icon => {
        icon.addEventListener('click', function() {
            const input = this.previousElementSibling;
            const type = input.getAttribute('type') === 'password' ? 'text' : 'password';
            input.setAttribute('type', type);
            this.src = type === 'password' ? 'images/eye.svg' : 'images/eye-slash.svg';
            this.alt = type === 'password' ? 'Show answer' : 'Hide answer';
        });
    });

    // Add input event listeners for real-time validation
    const answerInputs = ['answer1', 'answer2', 'answer3'];
    let validationTimeouts = {};

    answerInputs.forEach((inputId, index) => {
        const input = document.getElementById(inputId);
        const errorElement = document.getElementById(`${inputId}-error`);
        
        input.addEventListener('input', async (e) => {
            const answer = e.target.value.trim();
            
            // Clear any previous timeout
            if (validationTimeouts[inputId]) {
                clearTimeout(validationTimeouts[inputId]);
            }
            
            // Clear previous validation state
            errorElement.textContent = '';
            input.classList.remove('valid', 'invalid');
            
            if (!answer) {
                return;
            }
            
            // Show loading state
            errorElement.textContent = 'Verifying...';
            errorElement.style.color = '#666';
            
            // Debounce the validation to avoid too many requests
            validationTimeouts[inputId] = setTimeout(async () => {
                const questionNumber = index + 1;
                const isValid = await validateAnswer(questionNumber, answer);
                updateValidationUI(inputId, isValid);
            }, 500);
        });
    });

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        
        // Clear previous errors
        document.querySelectorAll('.error-msg').forEach(el => el.textContent = '');
        messageDiv.textContent = '';
        
        // Get all answer inputs
        const answer1 = document.getElementById("answer1").value.trim();
        const answer2 = document.getElementById("answer2").value.trim();
        const answer3 = document.getElementById("answer3").value.trim();
        
        // Check if all answers are filled
        let isValid = true;
        const answerInputs = ['answer1', 'answer2', 'answer3'];
        
        // First pass: Check if all fields are filled and validate them
        for (const inputId of answerInputs) {
            const input = document.getElementById(inputId);
            const errorElement = document.getElementById(`${inputId}-error`);
            
            if (!input.value.trim()) {
                errorElement.textContent = "Please answer this question";
                errorElement.style.color = "#f44336";
                isValid = false;
            } else if (!input.classList.contains('valid') && !input.classList.contains('invalid')) {
                // If the answer is filled but not validated yet, validate it now
                const questionNumber = parseInt(inputId.replace('answer', ''));
                const isAnswerValid = await validateAnswer(questionNumber, input.value.trim());
                updateValidationUI(inputId, isAnswerValid);
            }
        }
        
        if (!isValid) {
            messageDiv.textContent = "Please answer all the security questions";
            messageDiv.style.color = "red";
            return;
        }
        
        // Count how many answers are correct
        let correctCount = 0;
        for (const inputId of answerInputs) {
            const input = document.getElementById(inputId);
            if (input.classList.contains('valid')) {
                correctCount++;
            }
        }
        
        // Require at least 2 correct answers
        if (correctCount < 2) {
            messageDiv.textContent = "You need at least 2 correct answers to proceed. Please try again.";
            messageDiv.style.color = "red";
            return;
        }

        const formData = new FormData(form);
        const submitButton = form.querySelector('button[type="submit"]');
        const originalButtonText = submitButton.textContent;
        
        submitButton.disabled = true;
        submitButton.textContent = 'Verifying...';

        fetch('php/forgot-password.php', {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                // Redirect to change password page
                window.location.href = 'change-password.html?from=forgot';
            } else {
                messageDiv.textContent = data.message || 'Verification failed. Please try again.';
                messageDiv.style.color = "red";
            }
        })
        .catch(error => {
            console.error('Error:', error);
            messageDiv.textContent = "An error occurred. Please try again.";
            messageDiv.style.color = "red";
        })
        .finally(() => {
            submitButton.disabled = false;
            submitButton.textContent = originalButtonText;
        });
    });
});