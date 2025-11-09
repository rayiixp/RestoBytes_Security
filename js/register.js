document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("register-form");
    const personalInfo = document.getElementById("personal-info");
    const addressInfo = document.getElementById("address-info");
    const accountInfo = document.getElementById("account-info");
    const authQuestions = document.getElementById("auth-questions");

    const nextToAddressBtn = document.getElementById("next-to-address");
    const prevToPersonalBtn = document.getElementById("prev-to-personal");
    const nextToAccountBtn = document.getElementById("next-to-account");
    const prevToAddressBtn = document.getElementById("prev-to-address");
    const nextToAuthBtn = document.getElementById("next-to-auth");
    const prevToAccountBtn = document.getElementById("prev-to-account");

    const birthdateInput = document.getElementById("birthdate");
    const ageInput = document.getElementById("age");
    const extensionSelect = document.getElementById("extension-name");
    const passwordInput = document.getElementById("password");
    const rePasswordInput = document.getElementById("re-password");
    const usernameInput = document.getElementById("username");
    const idInput = document.getElementById("id-no");
    const question1Input = document.getElementById("question1");
    const question2Input = document.getElementById("question2");
    const question3Input = document.getElementById("question3");

    const steps = Array.from(document.querySelectorAll('.progress-bar .step'));
    const progressLineFill = document.querySelector('.progress-line-fill');

    const updateProgress = (currentStep) => {
        steps.forEach((step, index) => {
            if (index < currentStep) {
                step.classList.add('active');
            } else {
                step.classList.remove('active');
            }
        });

        const activeSteps = steps.filter(step => step.classList.contains('active'));
        const progressWidth = ((activeSteps.length - 1) / (steps.length - 1)) * 100;
        progressLineFill.style.width = `${progressWidth}%`;
    };

    const showSection = (sectionToShow) => {
        const sections = [personalInfo, addressInfo, accountInfo, authQuestions];
        sections.forEach(section => {
            section.classList.remove('active');
        });
        sectionToShow.classList.add('active');
    };

    nextToAddressBtn.addEventListener("click", () => {
        if (validateSection(personalInfo)) {
            showSection(addressInfo);
            updateProgress(2);
        }
    });

    prevToPersonalBtn.addEventListener("click", () => {
        showSection(personalInfo);
        updateProgress(1);
    });

    nextToAccountBtn.addEventListener("click", () => {
        if (validateSection(addressInfo)) {
            showSection(accountInfo);
            updateProgress(3);
        }
    });

    prevToAddressBtn.addEventListener("click", () => {
        showSection(addressInfo);
        updateProgress(2);
    });

    nextToAuthBtn.addEventListener("click", () => {
        if (validateSection(accountInfo)) {
            showSection(authQuestions);
            updateProgress(4);
        }
    });

    prevToAccountBtn.addEventListener("click", () => {
        showSection(accountInfo);
        updateProgress(3);
    });

    birthdateInput.addEventListener("change", function () {
        const birthDate = new Date(this.value);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();

        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }

        ageInput.value = age;

        if (age < 18) {
            document.getElementById("age-error").textContent = "Must be 18 years or older";
        } else {
            document.getElementById("age-error").textContent = "";
        }
    });

    passwordInput.addEventListener("input", function () {
        const password = this.value;
        const strengthDiv = document.getElementById("password-strength");
        const strength = checkPasswordStrength(password);

        strengthDiv.textContent = strength.text;
        strengthDiv.className = "password-strength " + strength.class;
    });

    const inputs = form.querySelectorAll('input[type="text"], input[type="email"], input[type="password"], input[type="date"], select');
    inputs.forEach((input) => {
        input.addEventListener("input", function () {
            validateField(this);
        });
    });

    usernameInput.addEventListener("blur", function () {
        checkUsernameAvailability(this.value);
    });

    const emailInput = document.getElementById("email");
    emailInput.addEventListener("blur", function () {
        checkEmailAvailability(this.value);
    });

    idInput.addEventListener("blur", function () {
        checkIdAvailability(this.value);
    });

    const otherExtensionInput = document.getElementById("other-extension");

    extensionSelect.addEventListener("change", function () {
        if (this.value === "I") {
            otherExtensionInput.style.display = "block";
            otherExtensionInput.required = true;
        } else {
            otherExtensionInput.style.display = "none";
            otherExtensionInput.required = false;
            document.getElementById("ext-error").textContent = "";
        }
    });

    form.addEventListener("submit", (e) => {
        e.preventDefault();

        showServerMessage('', false);

        if (validateSection(authQuestions)) {
            const submitButton = form.querySelector('button[type="submit"]');
            const originalButtonText = submitButton.textContent;
            submitButton.disabled = true;
            submitButton.textContent = 'Registering...';

            const formData = new FormData(form);

            fetch('php/register.php', {
                method: 'POST',
                body: formData,
                credentials: 'same-origin'
            })
            .then((resp) => resp.json())
            .then((data) => {
                if (data && data.success) {
                    showServerMessage(data.message || 'Registration successful', true);
                    setTimeout(() => {
                        window.location.href = 'login.html';
                    }, 1200);
                } else {
                    const msg = (data && data.message) ? data.message : 'Registration failed';
                    showServerMessage(msg, false);
                }
            })
            .catch((err) => {
                console.error('Registration error:', err);
                showServerMessage('Network or server error. Please try again later.', false);
            })
            .finally(() => {
                submitButton.disabled = false;
                submitButton.textContent = originalButtonText;
            });
        }
    });

    function showServerMessage(message, success) {
        let el = document.getElementById('server-message');
        if (!el) {
            el = document.createElement('div');
            el.id = 'server-message';
            el.style.marginTop = '12px';
            el.style.fontWeight = '600';
            authQuestions.appendChild(el);
        }
        el.textContent = message;
        el.style.color = success ? 'green' : 'crimson';
    }

    function getErrorElementId(fieldName) {
        switch (fieldName) {
            case 'id_no': return 'id-error';
            case 'first_name': return 'fname-error';
            case 'middle_name': return 'mname-error';
            case 'last_name': return 'lname-error';
            case 'extension_name': return 'ext-error';
            case 'other_extension': return 'ext-error';
            case 'birthdate': return 'birth-error';
            case 're_password': return 'repass-error';
            default: return fieldName.replace('_', '') + '-error';
        }
    }

    function validateField(field) {
        const value = field.value.trim();
        const fieldName = field.name;
        const errorElementId = getErrorElementId(fieldName);
        const errorElement = document.getElementById(errorElementId);

        if (!errorElement) return;

        let errorMessage = "";

        if (["first_name", "middle_name", "last_name", "other_extension"].includes(fieldName)) {
            errorMessage = validateName(value, fieldName);
        }
        if (fieldName === "id_no") {
            errorMessage = validateIdNumber(value);
        }
        if (["street", "barangay", "city", "province", "country"].includes(fieldName)) {
            errorMessage = validateAddressField(value, fieldName);
        }
        if (fieldName === "zipcode") {
            errorMessage = validateZipCode(value);
        }
        if (fieldName === "email") {
            errorMessage = validateEmail(value);
        }
        if (fieldName === "birthdate" && !value) {
            errorMessage = "Birthdate is required";
        }
        if (fieldName === "age" && !field.value) {
            errorMessage = "Age is required";
        }
        if (fieldName === "username" && !value) {
            errorMessage = "Username is required";
        }
        if (fieldName === "age" && !field.value) {
            errorMessage = "Age is required";
        }
        if (fieldName === "password") {
            errorMessage = validatePassword(value);
        }
        if (fieldName === "re_password") {
            errorMessage = validateRePassword(value);
        }
        if (["question1", "question2", "question3"].includes(fieldName)) {
            errorMessage = validateAuthQuestion(value, fieldName);
        }
        if (field.tagName === 'SELECT' && !value && field.hasAttribute('required')) {
            if(fieldName === 'sex') {
                errorMessage = "Sex is required";
            } else {
                errorMessage = "This field is required";
            }
        }

        const currentError = errorElement.textContent;
        const isAsyncError = currentError === "Username already exists" || currentError === "ID Number already exists";

        if (isAsyncError && errorMessage === "") {
            return;
        }

        errorElement.textContent = errorMessage;
    }

    function validateName(value, fieldName) {
        const isOptional = fieldName === "middle_name";
        if (!value && !isOptional) {
            if (fieldName === 'first_name') return "First name is required";
            if (fieldName === 'last_name') return "Last name is required";
        }
        if (!value && isOptional) return "";
        if (/[^a-zA-Z\s]/.test(value)) return "Special characters are not allowed";
        if (/\d[a-zA-Z]/.test(value)) return "Numbers followed by letters are not allowed";
        if (/\s{2,}/.test(value)) return "Double spaces are not allowed";
        if (value === value.toUpperCase() && value.length > 1) return "All capital letters are not allowed";
        if (/(.)\1{2,}/i.test(value)) return "Three consecutive same letters are not allowed";
        const words = value.split(" ");
        for (const word of words) {
            if (word.length > 0 && word[0] !== word[0].toUpperCase()) {
                return "First letter of each word must be capitalized";
            }
            if (word.length > 1 && word.slice(1) !== word.slice(1).toLowerCase()) {
                return "Only first letter should be capitalized";
            }
        }
        return "";
    }

    function validateIdNumber(value) {
        if (!value) return "ID Number is required";
        const pattern = /^\d{4}-\d{4}$/;
        if (!pattern.test(value)) return "ID Number must be in format xxxx-xxxx";
        return "";
    }

    function validateAddressField(value, fieldName) {
        if (!value) return `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)} is required`;
        if (value.length < 2) return `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)} must be at least 2 characters`;
        return "";
    }

    function validateZipCode(value) {
        if (!value) return "Zip Code is required";
        if (value && !/^\d{4,6}$/.test(value)) return "Zip code must be 4-6 digits";
        return "";
    }

    function validateEmail(value) {
        if (!value) return "Email is required";
        const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!pattern.test(value)) return "Invalid email format";
        return "";
    }

    function validatePassword(value) {
        if (!value) return "Password is required";
        if (value.length < 8) return "Password must be at least 8 characters long";
        if (!/[a-zA-Z]/.test(value) || !/\d/.test(value) || !/[^a-zA-Z\d]/.test(value)) {
            return "Password must contain letters, numbers, and symbols.";
        }
        return "";
    }

    function validateRePassword(value) {
        if (!value) return "Please re-enter your password";
        if (value !== passwordInput.value) return "Passwords do not match";
        return "";
    }

    function validateAuthQuestion(value, fieldName) {
        if (!value) {
            if(fieldName === 'question1') return "Question 1 is required";
            if(fieldName === 'question2') return "Question 2 is required";
            if(fieldName === 'question3') return "Question 3 is required";
        }
        return "";
    }

    function checkPasswordStrength(password) {
        let score = 0;
        if (password.length >= 8) score++;
        if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
        if (/\d/.test(password)) score++;
        if (/[^a-zA-Z\d]/.test(password)) score++;

        if (password.length >= 8 && /[a-zA-Z]/.test(password) && /\d/.test(password) && /[^a-zA-Z\d]/.test(password)) {
            return { text: "Strong", class: "strong" };
        } else if (score >= 3) {
            return { text: "Medium", class: "medium" };
        } else {
            return { text: "Weak", class: "weak" };
        }
    }

    function checkUsernameAvailability(username) {
        if (!username) return;
        fetch(`php/check_username.php?username=${encodeURIComponent(username)}`)
            .then(response => response.json())
            .then(data => {
                const errorElement = document.getElementById("username-error");
                if (data.exists) {
                    errorElement.textContent = "Username already exists";
                } else {
                    errorElement.textContent = "";
                }
            })
            .catch(error => console.error('Error checking username:', error));
    }

    function checkIdAvailability(id) {
        if (!id) return;
        fetch(`php/check_id.php?id_no=${encodeURIComponent(id)}`)
            .then(response => response.json())
            .then(data => {
                const errorElement = document.getElementById("id-error");
                if (data.exists) {
                    errorElement.textContent = "ID Number already exists";
                } else {
                    if (errorElement.textContent === "ID Number already exists") {
                        errorElement.textContent = "";
                    }
                }
            })
            .catch(error => console.error('Error checking ID:', error));
    }

    function checkEmailAvailability(email) {
        if (!email) return;
        fetch(`php/check_email.php?email=${encodeURIComponent(email)}`)
            .then(response => response.json())
            .then(data => {
                const errorElement = document.getElementById("email-error");
                if (data.exists) {
                    errorElement.textContent = "Email address already exists";
                } else {
                    if (errorElement.textContent === "Email address already exists") {
                        errorElement.textContent = "";
                    }
                }
            })
            .catch(error => console.error('Error checking email:', error));
    }

    function validateSection(section) {
        let isValid = true;
        const fields = section.querySelectorAll("input[required], select[required]");
        fields.forEach(field => {
            validateField(field);
            const errorElementId = getErrorElementId(field.name);
            const errorElement = document.getElementById(errorElementId);
            if (errorElement && errorElement.textContent) {
                isValid = false;
            }
        });

        const errorMessages = section.querySelectorAll('.error-msg');
        errorMessages.forEach(msg => {
            if (msg.textContent) isValid = false;
        });

        return isValid;
    }

    const togglePasswordIcon = document.getElementById("toggle-password");
    const toggleRePasswordIcon = document.getElementById("toggle-re-password");
    const toggleQuestion1Icon = document.getElementById("toggle-question1");
    const toggleQuestion2Icon = document.getElementById("toggle-question2");
    const toggleQuestion3Icon = document.getElementById("toggle-question3");

    if (togglePasswordIcon) {
        togglePasswordIcon.addEventListener("click", () => {
            togglePasswordVisibility(passwordInput, togglePasswordIcon);
        });
    }

    if (toggleRePasswordIcon) {
        toggleRePasswordIcon.addEventListener("click", () => {
            togglePasswordVisibility(rePasswordInput, toggleRePasswordIcon);
        });
    }

    if (toggleQuestion1Icon) {
        toggleQuestion1Icon.addEventListener("click", () => {
            togglePasswordVisibility(question1Input, toggleQuestion1Icon);
        });
    }

    if (toggleQuestion2Icon) {
        toggleQuestion2Icon.addEventListener("click", () => {
            togglePasswordVisibility(question2Input, toggleQuestion2Icon);
        });
    }

    if (toggleQuestion3Icon) {
        toggleQuestion3Icon.addEventListener("click", () => {
            togglePasswordVisibility(question3Input, toggleQuestion3Icon);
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

    // Initial state
    showSection(personalInfo);
    updateProgress(1);
});
