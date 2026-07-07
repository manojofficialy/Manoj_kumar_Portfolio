// Authentication JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Modal elements
    const loginModal = document.getElementById('login-modal');
    const registerModal = document.getElementById('register-modal');
    const loginBtn = document.getElementById('login-btn');
    const showRegister = document.getElementById('show-register');
    const showLogin = document.getElementById('show-login');
    const closeButtons = document.querySelectorAll('.close');
    
    // Check if user is already logged in
    checkLoginStatus();
    
    // Open login modal
    if (loginBtn) {
        loginBtn.addEventListener('click', function(e) {
            e.preventDefault();
            loginModal.style.display = 'block';
        });
    }
    
    // Show register form
    if (showRegister) {
        showRegister.addEventListener('click', function(e) {
            e.preventDefault();
            loginModal.style.display = 'none';
            registerModal.style.display = 'block';
        });
    }
    
    // Show login form
    if (showLogin) {
        showLogin.addEventListener('click', function(e) {
            e.preventDefault();
            registerModal.style.display = 'none';
            loginModal.style.display = 'block';
        });
    }
    
    // Close modals
    closeButtons.forEach(button => {
        button.addEventListener('click', function() {
            loginModal.style.display = 'none';
            registerModal.style.display = 'none';
        });
    });
    
    // Close modal when clicking outside
    window.addEventListener('click', function(e) {
        if (e.target === loginModal) {
            loginModal.style.display = 'none';
        }
        if (e.target === registerModal) {
            registerModal.style.display = 'none';
        }
    });
    
    // Login form submission
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            loginUser();
        });
    }
    
    // Register form submission
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            registerUser();
        });
    }
});

// Check if user is logged in
function checkLoginStatus() {
    const user = JSON.parse(localStorage.getItem('user'));
    const userNav = document.getElementById('user-nav');
    const adminNav = document.getElementById('admin-nav');
    
    if (user) {
        userNav.innerHTML = `
            <div class="user-dropdown">
                <a href="#" class="nav-link">Welcome, ${user.name}</a>
                <div class="dropdown-content">
                    <a href="profile.html">My Profile</a>
                    <a href="my-bookings.html">My Bookings</a>
                    <a href="#" id="logout-btn">Logout</a>
                </div>
            </div>
        `;
        
        // Show admin panel if user is admin
        if (user.role === 'admin') {
            adminNav.style.display = 'block';
        }
        
        // Add logout functionality
        document.getElementById('logout-btn').addEventListener('click', function(e) {
            e.preventDefault();
            logoutUser();
        });
    }
}

// Login user
function loginUser() {
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    // In a real application, this would be an API call
    // For demo purposes, we'll use hardcoded values
    if (email === 'admin@railease.com' && password === 'admin123') {
        const user = {
            id: 1,
            name: 'Admin User',
            email: email,
            role: 'admin'
        };
        localStorage.setItem('user', JSON.stringify(user));
        document.getElementById('login-modal').style.display = 'none';
        checkLoginStatus();
        alert('Login successful!');
    } else if (email === 'user@example.com' && password === 'user123') {
        const user = {
            id: 2,
            name: 'John Doe',
            email: email,
            role: 'user'
        };
        localStorage.setItem('user', JSON.stringify(user));
        document.getElementById('login-modal').style.display = 'none';
        checkLoginStatus();
        alert('Login successful!');
    } else {
        alert('Invalid email or password. Please try again.');
    }
}

// Register user
function registerUser() {
    const name = document.getElementById('reg-name').value;
    const email = document.getElementById('reg-email').value;
    const phone = document.getElementById('reg-phone').value;
    const password = document.getElementById('reg-password').value;
    const confirmPassword = document.getElementById('reg-confirm-password').value;
    
    // Basic validation
    if (password !== confirmPassword) {
        alert('Passwords do not match. Please try again.');
        return;
    }
    
    if (password.length < 6) {
        alert('Password must be at least 6 characters long.');
        return;
    }
    
    // In a real application, this would be an API call
    const user = {
        id: Date.now(), // Simple ID generation for demo
        name: name,
        email: email,
        phone: phone,
        role: 'user'
    };
    
    localStorage.setItem('user', JSON.stringify(user));
    document.getElementById('register-modal').style.display = 'none';
    checkLoginStatus();
    alert('Registration successful! You are now logged in.');
}

// Logout user
function logoutUser() {
    localStorage.removeItem('user');
    checkLoginStatus();
    alert('You have been logged out.');
}