// API Configuration
const API_URL = window.location.hostname === 'localhost' 
    ? 'http://localhost:5002/api' 
    : '/api';

// Utility function for API calls
async function apiCall(endpoint, method = 'GET', data = null, token = null) {
    const options = {
        method: method,
        headers: {
            'Content-Type': 'application/json',
        },
    };

    if (token) {
        options.headers['Authorization'] = `Bearer ${token}`;
    }

    if (data) {
        options.body = JSON.stringify(data);
    }

    try {
        const response = await fetch(`${API_URL}${endpoint}`, options);
        const result = await response.json();
        return result;
    } catch (error) {
        console.error('API Error:', error);
        return { success: false, message: 'Network error. Please try again.' };
    }
}

// Token management
function getToken() {
    return localStorage.getItem('rhythmToken');
}

function setToken(token) {
    localStorage.setItem('rhythmToken', token);
}

function removeToken() {
    localStorage.removeItem('rhythmToken');
}

function getUser() {
    const userData = localStorage.getItem('rhythmUser');
    return userData ? JSON.parse(userData) : null;
}

function setUser(user) {
    localStorage.setItem('rhythmUser', JSON.stringify(user));
}

function removeUser() {
    localStorage.removeItem('rhythmUser');
}

// Check if user is logged in
function isLoggedIn() {
    return !!getToken();
}

// Toggle Mobile Menu
function toggleMenu() {
    document.querySelector('.menu').classList.toggle('active');
}

// Close mobile menu on link click
document.querySelectorAll('.nav-item a').forEach(link => {
    link.addEventListener('click', () => {
        document.querySelector('.menu').classList.remove('active');
    });
});

// Modal Functions
function openRegistrationModal() {
    document.getElementById('registrationModal').style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function closeRegistrationModal() {
    document.getElementById('registrationModal').style.display = 'none';
    document.body.style.overflow = 'auto';
}

function openLoginModal() {
    document.getElementById('loginModal').style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function closeLoginModal() {
    document.getElementById('loginModal').style.display = 'none';
    document.body.style.overflow = 'auto';
}

function switchToLogin() {
    closeRegistrationModal();
    openLoginModal();
}

function switchToRegister() {
    closeLoginModal();
    openRegistrationModal();
}

// Close modals on outside click
window.addEventListener('click', (event) => {
    const regModal = document.getElementById('registrationModal');
    const loginModal = document.getElementById('loginModal');
    
    if (event.target === regModal) {
        closeRegistrationModal();
    }
    if (event.target === loginModal) {
        closeLoginModal();
    }
});

// Registration Form Handler
document.getElementById('registrationForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const form = e.target;
    const messageDiv = document.getElementById('regMessage');
    
    // Get form values
    const name = document.getElementById('regName').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value;
    const phone = document.getElementById('regPhone').value.trim();
    const age = parseInt(document.getElementById('regAge').value);
    const fitnessGoal = document.getElementById('regGoal').value;
    const membershipType = document.getElementById('regMembership').value;

    // Validate
    if (!name || !email || !password) {
        showMessage(messageDiv, 'Please fill in all required fields.', 'error');
        return;
    }

    if (password.length < 6) {
        showMessage(messageDiv, 'Password must be at least 6 characters.', 'error');
        return;
    }

    // Show loading state
    const submitBtn = form.querySelector('.btn');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Registering...';
    submitBtn.disabled = true;

    try {
        const result = await apiCall('/register', 'POST', {
            name,
            email,
            password,
            phone,
            age,
            fitnessGoal,
            membershipType
        });

        if (result.success) {
            // Save token and user data
            setToken(result.token);
            setUser(result.user);
            
            showMessage(messageDiv, 'Registration successful! Welcome to Rhythm Fitness!', 'success');
            
            // Reset form
            form.reset();
            
            // Close modal after success
            setTimeout(() => {
                closeRegistrationModal();
                // Update UI to show logged in state
                updateUIForLoggedInUser();
            }, 2000);
        } else {
            showMessage(messageDiv, result.message || 'Registration failed. Please try again.', 'error');
        }
    } catch (error) {
        showMessage(messageDiv, 'An error occurred. Please try again.', 'error');
    } finally {
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
});

// Login Form Handler
document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const form = e.target;
    const messageDiv = document.getElementById('loginMessage');
    
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;

    if (!email || !password) {
        showMessage(messageDiv, 'Please fill in all fields.', 'error');
        return;
    }

    const submitBtn = form.querySelector('.btn');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Logging in...';
    submitBtn.disabled = true;

    try {
        const result = await apiCall('/login', 'POST', { email, password });

        if (result.success) {
            setToken(result.token);
            setUser(result.user);
            
            showMessage(messageDiv, 'Login successful! Welcome back!', 'success');
            
            form.reset();
            
            setTimeout(() => {
                closeLoginModal();
                updateUIForLoggedInUser();
            }, 1500);
        } else {
            showMessage(messageDiv, result.message || 'Login failed. Please check your credentials.', 'error');
        }
    } catch (error) {
        showMessage(messageDiv, 'An error occurred. Please try again.', 'error');
    } finally {
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
});

// Helper function to show messages
function showMessage(element, text, type) {
    element.textContent = text;
    element.className = 'message ' + type;
    element.style.display = 'block';
    
    // Auto hide after 5 seconds
    clearTimeout(element._timeout);
    element._timeout = setTimeout(() => {
        element.style.display = 'none';
    }, 5000);
}

// Update UI for logged in user
function updateUIForLoggedInUser() {
    const user = getUser();
    if (user) {
        // Update the register button to show profile
        const registerBtn = document.querySelector('.menu .btn');
        registerBtn.textContent = `👋 ${user.name}`;
        registerBtn.href = '#';
        registerBtn.onclick = (e) => {
            e.preventDefault();
            alert(`Welcome ${user.name}!\nEmail: ${user.email}\nMembership: ${user.membershipType}\nGoal: ${user.fitnessGoal}`);
        };
        
        // Also update the "Get Started Now" buttons
        document.querySelectorAll('.btn.mt, .btn.bt').forEach(btn => {
            if (btn.textContent.includes('Get Started') || btn.textContent.includes('Book Now')) {
                btn.textContent = '💪 My Profile';
                btn.onclick = (e) => {
                    e.preventDefault();
                    const user = getUser();
                    alert(`Welcome ${user.name}!\nEmail: ${user.email}\nMembership: ${user.membershipType}\nGoal: ${user.fitnessGoal}\n\nKeep pushing your limits! 💪`);
                };
            }
        });
    }
}

// Check login status on page load
document.addEventListener('DOMContentLoaded', () => {
    if (isLoggedIn()) {
        updateUIForLoggedInUser();
    }
});

// Smooth scroll for navigation
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Scroll animation for sections
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe all sections for animation
document.querySelectorAll('.section, .header').forEach(section => {
    section.style.opacity = '0';
    section.style.transform = 'translateY(30px)';
    section.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(section);
});

// Keyboard shortcuts - Escape to close modals
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeRegistrationModal();
        closeLoginModal();
    }
});

// Auto-close modals on Escape key
console.log('🏋️ Rhythm Fitness Website Loaded Successfully!');
console.log('💪 Stay fit, stay healthy!');