// Get form elements
const form = document.getElementById('registrationForm');
const username = document.getElementById('username');
const email = document.getElementById('email');
const password = document.getElementById('password');
const confirmPassword = document.getElementById('confirmPassword');
const submitBtn = document.getElementById('submitBtn');
const togglePassword = document.getElementById('togglePassword');

// Get error message elements
const usernameError = document.getElementById('usernameError');
const emailError = document.getElementById('emailError');
const passwordError = document.getElementById('passwordError');
const confirmPasswordError = document.getElementById('confirmPasswordError');

// Success and error messages
const successMessage = document.getElementById('successMessage');
const errorMessage = document.getElementById('errorMessage');

// Password strength indicator
const passwordStrength = document.getElementById('passwordStrength');

// Toggle password visibility
togglePassword.addEventListener('click', function() {
    const type = password.getAttribute('type') === 'password' ? 'text' : 'password';
    password.setAttribute('type', type);
    this.textContent = type === 'password' ? '👁️' : '🙈';
});

// Real-time validation functions
function validateUsername() {
    const value = username.value.trim();
    if (value.length === 0) {
        usernameError.textContent = '';
        username.classList.remove('error', 'success');
        return false;
    }
    if (value.length < 3) {
        usernameError.textContent = '❌ Username must be at least 3 characters';
        username.classList.add('error');
        username.classList.remove('success');
        return false;
    } else if (value.length > 20) {
        usernameError.textContent = '❌ Username cannot exceed 20 characters';
        username.classList.add('error');
        username.classList.remove('success');
        return false;
    } else if (!/^[a-zA-Z0-9_]+$/.test(value)) {
        usernameError.textContent = '❌ Username can only contain letters, numbers, and underscores';
        username.classList.add('error');
        username.classList.remove('success');
        return false;
    } else {
        usernameError.textContent = '✅ Valid username';
        usernameError.style.color = '#2ed573';
        username.classList.remove('error');
        username.classList.add('success');
        return true;
    }
}

function validateEmail() {
    const value = email.value.trim();
    if (value.length === 0) {
        emailError.textContent = '';
        email.classList.remove('error', 'success');
        return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) {
        emailError.textContent = '❌ Please enter a valid email address';
        emailError.style.color = '#ff4757';
        email.classList.add('error');
        email.classList.remove('success');
        return false;
    } else {
        emailError.textContent = '✅ Valid email';
        emailError.style.color = '#2ed573';
        email.classList.remove('error');
        email.classList.add('success');
        return true;
    }
}

function validatePassword() {
    const value = password.value.trim();
    if (value.length === 0) {
        passwordError.textContent = '';
        password.classList.remove('error', 'success');
        updatePasswordStrength(value);
        return false;
    }
    if (value.length < 6) {
        passwordError.textContent = '❌ Password must be at least 6 characters';
        passwordError.style.color = '#ff4757';
        password.classList.add('error');
        password.classList.remove('success');
        updatePasswordStrength(value);
        return false;
    } else {
        passwordError.textContent = '✅ Strong password';
        passwordError.style.color = '#2ed573';
        password.classList.remove('error');
        password.classList.add('success');
        updatePasswordStrength(value);
        return true;
    }
}

function updatePasswordStrength(value) {
    if (value.length === 0) {
        passwordStrength.className = 'password-strength';
        return;
    }
    if (value.length < 6) {
        passwordStrength.className = 'password-strength weak';
    } else if (value.length < 10) {
        passwordStrength.className = 'password-strength medium';
    } else {
        passwordStrength.className = 'password-strength strong';
    }
}

function validateConfirmPassword() {
    const passwordValue = password.value.trim();
    const confirmValue = confirmPassword.value.trim();
    
    if (confirmValue.length === 0) {
        confirmPasswordError.textContent = '';
        confirmPassword.classList.remove('error', 'success');
        return false;
    }
    
    if (passwordValue !== confirmValue) {
        confirmPasswordError.textContent = '❌ Passwords do not match';
        confirmPasswordError.style.color = '#ff4757';
        confirmPassword.classList.add('error');
        confirmPassword.classList.remove('success');
        return false;
    } else {
        confirmPasswordError.textContent = '✅ Passwords match';
        confirmPasswordError.style.color = '#2ed573';
        confirmPassword.classList.remove('error');
        confirmPassword.classList.add('success');
        return true;
    }
}

// Add event listeners for real-time validation
username.addEventListener('input', function() {
    validateUsername();
    clearMessages();
});

email.addEventListener('input', function() {
    validateEmail();
    clearMessages();
});

password.addEventListener('input', function() {
    validatePassword();
    if (confirmPassword.value.trim()) {
        validateConfirmPassword();
    }
    clearMessages();
});

confirmPassword.addEventListener('input', function() {
    validateConfirmPassword();
    clearMessages();
});

// Clear success/error messages when typing
function clearMessages() {
    successMessage.className = 'success-message';
    successMessage.style.background = '';
    successMessage.style.color = '';
    errorMessage.className = 'error-message-global';
    errorMessage.style.display = 'none';
}

// Form submission
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Validate all fields
    const isUsernameValid = validateUsername();
    const isEmailValid = validateEmail();
    const isPasswordValid = validatePassword();
    const isConfirmValid = validateConfirmPassword();

    if (isUsernameValid && isEmailValid && isPasswordValid && isConfirmValid) {
        // Disable submit button and show loading
        submitBtn.disabled = true;
        document.querySelector('.btn-text').textContent = 'Registering...';
        document.querySelector('.btn-loader').style.display = 'inline-block';
        
        // Prepare data
        const formData = {
            username: username.value.trim(),
            email: email.value.trim(),
            password: password.value.trim()
        };

        try {
            // Send data to backend
            const response = await fetch('http://localhost:5000/api/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (response.ok) {
                successMessage.textContent = '✅ ' + data.message;
                successMessage.className = 'success-message show';
                successMessage.style.background = '#d4edda';
                successMessage.style.color = '#155724';
                form.reset();
                // Remove success classes
                document.querySelectorAll('input').forEach(input => {
                    input.classList.remove('success');
                });
                passwordStrength.className = 'password-strength';
            } else {
                errorMessage.textContent = '❌ ' + data.message;
                errorMessage.className = 'error-message-global show';
                errorMessage.style.display = 'block';
                errorMessage.style.background = '#f8d7da';
                errorMessage.style.color = '#721c24';
            }
        } catch (error) {
            errorMessage.textContent = '❌ Error connecting to server. Please make sure the backend is running.';
            errorMessage.className = 'error-message-global show';
            errorMessage.style.display = 'block';
            errorMessage.style.background = '#f8d7da';
            errorMessage.style.color = '#721c24';
            console.error('Error:', error);
        } finally {
            // Enable submit button
            submitBtn.disabled = false;
            document.querySelector('.btn-text').textContent = 'Register';
            document.querySelector('.btn-loader').style.display = 'none';
        }
    } else {
        // Scroll to first error
        const firstError = document.querySelector('.error');
        if (firstError) {
            firstError.focus();
            firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }
});