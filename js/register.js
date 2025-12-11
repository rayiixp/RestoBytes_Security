document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("register-form");
    const infoSection = document.getElementById("info-section");
    const accountInfo = document.getElementById("account-info");
    const authQuestions = document.getElementById("auth-questions");

    const previousValues = {};

    // Removed auto-save functionality

    // Generate and set auto-increment ID
    function generateAndSetId() {
        const idInput = document.getElementById("id-no");
        if (idInput && !idInput.value) {
            fetch('php/generate_id.php')
                .then(response => {
                    if (!response.ok) {
                        throw new Error(`HTTP error! status: ${response.status}`);
                    }
                    return response.json();
                })
                .then(data => {
                    if (data.success && data.id) {
                        idInput.value = data.id;
                        idInput.placeholder = data.id;
                    } else {
                        console.error('Failed to generate ID:', data.message);
                        idInput.placeholder = "Error generating ID";
                    }
                })
                .catch(error => {
                    console.error('Error generating ID:', error);
                    idInput.placeholder = "Error generating ID";
                });
        }
    }

    // Generate ID on page load
    generateAndSetId();

    const nextToAccountBtn = document.getElementById("next-to-account");
    const prevToInfoBtn = document.getElementById("prev-to-info");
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
        const sections = [infoSection, accountInfo, authQuestions];
        sections.forEach(section => {
            section.classList.remove('active');
        });
        sectionToShow.classList.add('active');
        if (sectionToShow === infoSection) {
            document.body.classList.add('info-active');
        } else {
            document.body.classList.remove('info-active');
        }
    };

    if (nextToAccountBtn) {
        nextToAccountBtn.addEventListener("click", () => {
            if (validateSection(infoSection)) {
                showSection(accountInfo);
                updateProgress(2);
            }
        });
    }

    if (prevToInfoBtn) {
        prevToInfoBtn.addEventListener("click", () => {
            showSection(infoSection);
            updateProgress(1);
        });
    }

    if (nextToAuthBtn) {
        nextToAuthBtn.addEventListener("click", () => {
            if (validateSection(accountInfo)) {
                showSection(authQuestions);
                updateProgress(3);
            }
        });
    }

    if (prevToAccountBtn) {
        prevToAccountBtn.addEventListener("click", () => {
            showSection(accountInfo);
            updateProgress(2);
        });
    }

    function calculateAge() {
        const birthdateValue = birthdateInput.value;
        const ageError = document.getElementById("age-error");
        
        if (!birthdateValue) {
            ageInput.value = "";
            ageError.textContent = "";
            return false;
        }
        
        const birthDate = new Date(birthdateValue);
        const today = new Date();
        
        // Check if birthdate is in the future
        if (birthDate > today) {
            ageInput.value = "0";
            ageError.textContent = "Birthdate cannot be in the future";
            return false;
        }
        
        // Calculate age
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();

        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }

        ageInput.value = age;

        // Validate age
        if (age < 0) {
            ageError.textContent = "Please enter a valid birthdate";
            return false;
        } else if (age < 18) {
            ageError.textContent = "Must be 18 years or older";
            return false;
        } else if (age > 120) {
            ageError.textContent = "Please enter a valid birthdate";
            return false;
        } else {
            ageError.textContent = "";
            return true;
        }
    }

    birthdateInput.addEventListener("change", () => {
        calculateAge();
    });
    
    birthdateInput.addEventListener("input", () => {
        calculateAge();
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
        
        input.addEventListener("change", function () {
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
                    // Registration successful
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
            case 'zipcode': return 'zip-error';
            case 'question1': return 'q1-error';
            case 'question2': return 'q2-error';
            case 'question3': return 'q3-error';
            case 're_password': return 'repass-error';
            default: return fieldName.replace(/_/g, '') + '-error';
        }
    }

    function validateField(field) {
        const value = field.value;
        const fieldName = field.name;
        const errorElementId = getErrorElementId(fieldName);
        const errorElement = document.getElementById(errorElementId);

        if (!errorElement) return;

        const previousValue = previousValues[fieldName] || "";
        previousValues[fieldName] = value;

        let errorMessage = "";

        if (["first_name", "middle_name", "last_name"].includes(fieldName)) {
            errorMessage = validateName(value, fieldName, previousValue);
        }
        else if (fieldName === "other_extension") {
            errorMessage = validateOtherExtension(value, previousValue);
        }
        else if (fieldName === "id_no") {
            errorMessage = validateIdNumber(value, previousValue);
        }
        else if (["street", "barangay", "city", "province", "country"].includes(fieldName)) {
            errorMessage = validateAddressField(value, fieldName, previousValue);
        }
        else if (fieldName === "zipcode") {
            errorMessage = validateZipCode(value, previousValue);
        }
        else if (fieldName === "email") {
            errorMessage = validateEmail(value, previousValue);
        }
        else if (fieldName === "birthdate" && !value) {
            errorMessage = "Birthdate is required";
        }
        else if (fieldName === "age" && !field.value) {
            errorMessage = "Age is required";
        }
        else if (fieldName === "username") {
            errorMessage = validateUsername(value, previousValue);
        }
        else if (fieldName === "password") {
            errorMessage = validatePassword(value);
        }
        else if (fieldName === "re_password") {
            errorMessage = validateRePassword(value);
        }
        else if (["question1", "question2", "question3"].includes(fieldName)) {
            errorMessage = validateAuthQuestion(value, fieldName);
        }
        else if (field.tagName === 'SELECT' && !value && field.hasAttribute('required')) {
            if(fieldName === 'sex') {
                errorMessage = "Sex is required";
            } else {
                errorMessage = "This field is required";
            }
        }

        const currentError = errorElement.textContent;
        const isAsyncError = currentError === "Username already exists" || 
                            currentError === "ID Number already exists" || 
                            currentError === "Email address already exists";

        if (isAsyncError && errorMessage === "") {
            return;
        }

        errorElement.textContent = errorMessage;
    }

    function validateName(value, fieldName, previousValue = "") {
        const isOptional = fieldName === "middle_name";
        const trimmedValue = value.trim();
        
        if (!trimmedValue && !isOptional) {
            if (fieldName === 'first_name') return "First name is required";
            if (fieldName === 'last_name') return "Last name is required";
        }
        if (!trimmedValue && isOptional) return "";
        
        if (/^\s/.test(value)) return "Input cannot start with a space";
        if (/\s{2,}/.test(value)) return "Double spaces are not allowed";
        
        let newlyAddedChar = '';
        let newCharIndex = -1;
        if (value.length > previousValue.length) {
            for (let i = 0; i < value.length; i++) {
                if (i >= previousValue.length || value[i] !== previousValue[i]) {
                    newlyAddedChar = value[i];
                    newCharIndex = i;
                    break;
                }
            }
        }
        
        if (newlyAddedChar) {
            if (/\d/.test(newlyAddedChar)) {
                return "Numbers are not allowed";
            }
            if (/[^a-zA-Z\s\d]/.test(newlyAddedChar)) {
                return "Special characters are not allowed";
            }
            
            if (newCharIndex >= 2) {
                if (value[newCharIndex].toLowerCase() === value[newCharIndex - 1].toLowerCase() && 
                    value[newCharIndex].toLowerCase() === value[newCharIndex - 2].toLowerCase()) {
                    return "Three consecutive same letters are not allowed";
                }
            }
        }
        
        let hasNumbers = /\d/.test(trimmedValue);
        let hasSpecialChars = /[^a-zA-Z\s\d]/.test(trimmedValue);
        
        if (hasSpecialChars) {
            return "Special characters are not allowed";
        }
        if (hasNumbers) {
            return "Numbers are not allowed";
        }
        
        if (trimmedValue.length < 2) return "Minimum of 2 characters required";
        if (trimmedValue.length > 25) return "Maximum of 25 characters allowed";
        if (trimmedValue === trimmedValue.toUpperCase() && trimmedValue.length > 1) return "All capital letters are not allowed";
        if (/(.)\1{2,}/i.test(trimmedValue)) return "Three consecutive same letters are not allowed";
        
        const words = trimmedValue.split(" ");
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

    function validateIdNumber(value, previousValue = "") {
        const trimmedValue = value.trim();
        if (!trimmedValue) return "ID Number is required";
        if (/^\s/.test(value)) return "Input cannot start with a space";
        if (/\s/.test(trimmedValue)) return "Spaces are not allowed";
        
        let newlyAddedChar = '';
        if (value.length > previousValue.length) {
            for (let i = 0; i < value.length; i++) {
                if (i >= previousValue.length || value[i] !== previousValue[i]) {
                    newlyAddedChar = value[i];
                    break;
                }
            }
        }
        
        if (newlyAddedChar && !/[\d-]/.test(newlyAddedChar)) {
            return "Only numbers and dash (-) are allowed";
        }
        
        for (let i = 0; i < trimmedValue.length; i++) {
            if (!/[\d-]/.test(trimmedValue[i])) {
                return "Only numbers and dash (-) are allowed";
            }
        }
        
        if (!trimmedValue.includes('-')) return "ID Number must include a dash (-)";
        const pattern = /^\d{4}-\d{4}$/;
        if (!pattern.test(trimmedValue)) return "ID Number must be in format xxxx-xxxx";
        return "";
    }

    function validateAddressField(value, fieldName, previousValue = "") {
        const trimmedValue = value.trim();
        
        if (!trimmedValue) return `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)} is required`;
        
        if (/^\s/.test(value)) return "Input cannot start with a space";
        if (/\s{2,}/.test(value)) return "Double spaces are not allowed";
        
        if (["barangay", "city", "province", "country"].includes(fieldName)) {
            let newlyAddedChar = '';
            if (value.length > previousValue.length) {
                for (let i = 0; i < value.length; i++) {
                    if (i >= previousValue.length || value[i] !== previousValue[i]) {
                        newlyAddedChar = value[i];
                        break;
                    }
                }
            }
            
            if (newlyAddedChar) {
                if (/\d/.test(newlyAddedChar)) {
                    return "Numbers are not allowed";
                }
                if (/[^a-zA-Z\s.\d-]/.test(newlyAddedChar)) {
                    return "Special characters are not allowed";
                }
            }
            
            let hasNumbers = /\d/.test(trimmedValue);
            let hasSpecialChars = /[^a-zA-Z\s.\d-]/.test(trimmedValue);
            
            if (hasSpecialChars) {
                return "Special characters are not allowed";
            }
            if (hasNumbers) {
                return "Numbers are not allowed";
            }
        } else if (fieldName !== 'street') {
            if (/[^a-zA-Z0-9\s.-]/.test(trimmedValue)) return "Special characters are not allowed";
        }
        
        if (fieldName !== 'zip_code' && trimmedValue.length < 2) return "Minimum of 2 characters required";
        
        if (/([a-zA-Z])\1{2}(?!\1)/i.test(trimmedValue)) {
            return "Three consecutive same letters are not allowed";
        }
        
        if (fieldName === "street" && trimmedValue.length > 40) {
            return "Maximum of 40 characters allowed";
        }
        if (fieldName === "barangay" && trimmedValue.length > 40) {
            return "Maximum of 40 characters allowed";
        }
        if (fieldName === "city" && trimmedValue.length > 25) {
            return "Maximum of 25 characters allowed";
        }
        if (fieldName === "province" && trimmedValue.length > 20) {
            return "Maximum of 20 characters allowed";
        }
        
        if (fieldName === "street") {
            const purokRegex = /^Purok\s+\d+$/i;
            const streetRegex = /^(?:[A-Z][a-z]+|\d+)(?:\s+[A-Za-z0-9]+)*\s+(?:Street|Avenue|Boulevard|Road|Drive|Lane|Court)$/i;
            
            if (!purokRegex.test(trimmedValue) && !streetRegex.test(trimmedValue)) {
                return "Invalid format. Use 'Purok 1' for purok, or '123 Street' or 'Curato Street' for street address";
            }
            
            if (!purokRegex.test(trimmedValue)) {
                const streetSuffixes = [
                    'Street', 'Avenue', 'Boulevard', 'Road', 'Drive', 'Lane', 'Court'
                ];
                const words = trimmedValue.split(' ');
                const lastWord = words[words.length - 1];
                const secondLastWord = words.length > 1 ? words[words.length - 2] : '';
                
                const hasValidSuffix = streetSuffixes.includes(lastWord) || 
                                     (words.length > 1 && streetSuffixes.includes(`${secondLastWord} ${lastWord}`));
                
                if (!hasValidSuffix) {
                    return "Street address should include a valid suffix (e.g., St, St., Street, Ave, etc.)";
                }
            }
        }
        
        // Check capitalization for all words (except for street field which has its own validation)
        if (fieldName !== 'street') {
            const words = value.split(" ");
            for (const word of words) {
                if (word.length > 0 && word[0] !== word[0].toUpperCase()) {
                    return "First letter of each word must be capitalized";
                }
                if (word.length > 1 && word.slice(1) !== word.slice(1).toLowerCase()) {
                    return "Only first letter should be capitalized";
                }
            }
        }
        
        return "";
    }

    function validateZipCode(value, previousValue = "") {
        const trimmedValue = value.trim();
        if (!trimmedValue) return "Zip Code is required";
        if (/^\s/.test(value)) return "Input cannot start with a space";
        if (/\s/.test(trimmedValue)) return "Spaces are not allowed";
        
        let newlyAddedChar = '';
        if (value.length > previousValue.length) {
            for (let i = 0; i < value.length; i++) {
                if (i >= previousValue.length || value[i] !== previousValue[i]) {
                    newlyAddedChar = value[i];
                    break;
                }
            }
        }
        
        if (newlyAddedChar && !/[0-9]/.test(newlyAddedChar)) {
            return "Only numbers are allowed";
        }
        
        for (let i = 0; i < trimmedValue.length; i++) {
            if (!/[0-9]/.test(trimmedValue[i])) {
                return "Only numbers are allowed";
            }
        }
        
        if (trimmedValue.length < 4) return "Zip code must be exactly 4 digits";
        if (trimmedValue.length > 4) return "Zip code must be exactly 4 digits";
        return "";
    }

    function validateEmail(value) {
        if (!value) return "Email is required";
        if (value.length > 40) return "Maximum of 40 characters allowed";
        
        // Check for three consecutive same letters
        if (/([a-zA-Z])\1{2,}/i.test(value)) {
            return "Three consecutive same letters are not allowed";
        }
        
        const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!pattern.test(value)) return "Invalid email format";
        return "";
    }

    function validateUsername(value, previousValue = "") {
        const trimmedValue = value.trim();
        
        if (!trimmedValue) return "Username is required";
        
        if (/^\s/.test(value)) return "Input cannot start with a space";
        if (/\s{2,}/.test(value)) return "Double spaces are not allowed";
        
        // Check for capital letters first
        if (/[A-Z]/.test(trimmedValue)) return "Capital letters are not allowed in username";
        
        // Check for spaces in username
        if (/\s/.test(trimmedValue)) return "Spaces are not allowed in username";
        
        // Enforce firstname.lastname format (all lowercase, only one dot, no special chars)
        if (!/^[a-z]+\.[a-z]+$/.test(trimmedValue)) {
            return "Username must be in format: firstname.lastname";
        }
        
        // Check length
        if (trimmedValue.length < 3) return "Username must be at least 3 characters";
        if (trimmedValue.length > 30) return "Maximum of 30 characters allowed";
        
        // Check for three consecutive same letters
        if (/([a-z])\1{2,}/.test(trimmedValue)) {
            return "Three consecutive same letters are not allowed";
        }
        
        return "";
    }

    function validatePassword(value) {
        if (!value) return "Password is required";
        if (value.length < 8) return "Password must be at least 8 characters long";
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

    function validateOtherExtension(value) {
        if (!value) return "Other extension is required";
        // Limit to 3 characters maximum
        if (value.length > 3) return "Maximum of 3 characters allowed";
        // Only allow Roman numerals I, II, III, IV, V, VI, VII, VIII, IX, X (1-10)
        if (!/^[IVX]+$/.test(value)) return "Extension name must be a Roman numeral (e.g., II, III, IV)";
        // Validate the Roman numeral is between I and X (1-10)
        const romanToNum = {I:1, V:5, X:10};
        let num = 0;
        let prev = 0;
        
        for (let i = value.length - 1; i >= 0; i--) {
            const current = romanToNum[value[i]];
            if (current < prev) {
                num -= current;
            } else {
                num += current;
            }
            prev = current;
        }
        
        if (num < 1 || num > 10) {
            return "Only I to X are allowed";
        }
        
        return "";
    }

    function checkPasswordStrength(password) {
        if (password.length === 0) {
            return { text: "", class: "" };
        }
        if (password.length < 8) {
            return { text: "Weak", class: "weak" };
        }
        
        const hasLetters = /[a-zA-Z]/.test(password);
        const hasNumbers = /\d/.test(password);
        const hasSymbols = /[^a-zA-Z\d]/.test(password);

        if (hasLetters && hasNumbers && hasSymbols) {
            return { text: "Strong", class: "strong" };
        }
        if ((hasLetters && hasNumbers) || (hasLetters && hasSymbols) || (hasNumbers && hasSymbols)) {
            return { text: "Medium", class: "medium" };
        }
        return { text: "Weak", class: "weak" };
    }

    function checkUsernameAvailability(username) {
        if (!username) return;
        
        const errorElement = document.getElementById("username-error");
        if (!errorElement) {
            console.error('Username error element not found');
            return;
        }
        
        fetch(`php/check_username.php?username=${encodeURIComponent(username)}`)
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                return response.json();
            })
            .then(data => {
                if (data && data.exists) {
                    errorElement.textContent = "Username already exists";
                    errorElement.style.display = "block";
                } else {
                    if (errorElement.textContent === "Username already exists") {
                        errorElement.textContent = "";
                    }
                }
            })
            .catch(error => {
                console.error('Error checking username:', error);
                errorElement.textContent = "Error checking username availability";
                errorElement.style.display = "block";
            });
    }

    function checkIdAvailability(id) {
        if (!id) return;
        
        const errorElement = document.getElementById("id-error");
        if (!errorElement) {
            console.error('ID error element not found');
            return;
        }
        
        fetch(`php/check_id.php?id_no=${encodeURIComponent(id)}`)
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                return response.json();
            })
            .then(data => {
                if (data && data.exists) {
                    errorElement.textContent = "ID Number already exists";
                    errorElement.style.display = "block";
                } else {
                    if (errorElement.textContent === "ID Number already exists") {
                        errorElement.textContent = "";
                    }
                }
            })
            .catch(error => {
                console.error('Error checking ID:', error);
                errorElement.textContent = "Error checking ID availability";
                errorElement.style.display = "block";
            });
    }

    function checkEmailAvailability(email) {
        if (!email) return;
        
        const errorElement = document.getElementById("email-error");
        if (!errorElement) {
            console.error('Email error element not found');
            return;
        }
        
        fetch(`php/check_email.php?email=${encodeURIComponent(email)}`)
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                return response.json();
            })
            .then(data => {
                if (data && data.exists) {
                    errorElement.textContent = "Email address already exists";
                    errorElement.style.display = "block";
                } else {
                    if (errorElement.textContent === "Email address already exists") {
                        errorElement.textContent = "";
                    }
                }
            })
            .catch(error => {
                console.error('Error checking email:', error);
                errorElement.textContent = "Error checking email availability";
                errorElement.style.display = "block";
            });
    }

    function validateSection(section) {
        let isValid = true;
        const fields = section.querySelectorAll("input[required], select[required]");
        
        // Special handling for birthdate/age validation
        if (section === infoSection && birthdateInput.value) {
            if (!calculateAge()) {
                isValid = false;
            }
        }
        
        fields.forEach(field => {
            // Skip age field as it's handled by calculateAge()
            if (field.name === 'age') return;
            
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
    showSection(infoSection);
    updateProgress(1);
});
