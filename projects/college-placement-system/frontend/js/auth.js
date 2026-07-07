// Authentication functionality
document.getElementById('loginBtn').addEventListener('click', showAuthModal);
document.getElementById('registerBtn').addEventListener('click', showAuthModal);
document.getElementById('logoutBtn').addEventListener('click', logout);

function showAuthModal() {
    const authModal = document.getElementById('authModal');
    const authForms = document.getElementById('authForms');
    
    authForms.innerHTML = `
        <div class="auth-tabs">
            <button class="auth-tab active" data-form="login">Login</button>
            <button class="auth-tab" data-form="register">Register</button>
        </div>
        <form id="loginForm" class="auth-form active">
            <div class="form-group">
                <label for="loginEmail">Email</label>
                <input type="email" id="loginEmail" class="form-control" required>
            </div>
            <div class="form-group">
                <label for="loginPassword">Password</label>
                <input type="password" id="loginPassword" class="form-control" required>
            </div>
            <div class="form-group">
                <label for="loginRole">Role</label>
                <select id="loginRole" class="form-control" required>
                    <option value="student">Student</option>
                    <option value="teacher">Teacher</option>
                    <option value="admin">Admin</option>
                </select>
            </div>
            <button type="submit" class="btn btn-primary">Login</button>
        </form>
        <form id="registerForm" class="auth-form">
            <div class="form-group">
                <label for="registerName">Name</label>
                <input type="text" id="registerName" class="form-control" required>
            </div>
            <div class="form-group">
                <label for="registerEmail">Email</label>
                <input type="email" id="registerEmail" class="form-control" required>
            </div>
            <div class="form-group">
                <label for="registerPassword">Password</label>
                <input type="password" id="registerPassword" class="form-control" required>
            </div>
            <div class="form-group">
                <label for="registerRole">Role</label>
                <select id="registerRole" class="form-control" required>
                    <option value="student">Student</option>
                    <option value="teacher">Teacher</option>
                </select>
            </div>
            <div id="studentFields" style="display: none;">
                <div class="form-group">
                    <label for="registerRollNo">Roll No</label>
                    <input type="text" id="registerRollNo" class="form-control">
                </div>
                <div class="form-group">
                    <label for="registerPhone">Phone</label>
                    <input type="tel" id="registerPhone" class="form-control">
                </div>
            </div>
            <div id="teacherFields" style="display: none;">
                <div class="form-group">
                    <label for="registerPhone">Phone</label>
                    <input type="tel" id="registerTeacherPhone" class="form-control">
                </div>
            </div>
            <button type="submit" class="btn btn-success">Register</button>
        </form>
    `;
    
    authModal.style.display = 'flex';
    
    // Tab functionality
    document.querySelectorAll('.auth-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            const formType = tab.getAttribute('data-form');
            
            // Update active tab
            document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            // Show active form
            document.querySelectorAll('.auth-form').forEach(form => form.classList.remove('active'));
            document.getElementById(`${formType}Form`).classList.add('active');
        });
    });
    
    // Role-specific fields
    document.getElementById('registerRole').addEventListener('change', (e) => {
        document.getElementById('studentFields').style.display = 'none';
        document.getElementById('teacherFields').style.display = 'none';
        
        if (e.target.value === 'student') {
            document.getElementById('studentFields').style.display = 'block';
        } else if (e.target.value === 'teacher') {
            document.getElementById('teacherFields').style.display = 'block';
        }
    });
    
    // Form submissions
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    document.getElementById('registerForm').addEventListener('submit', handleRegister);
}

async function handleLogin(e) {
    e.preventDefault();
    
    const loginData = {
        email: document.getElementById('loginEmail').value,
        password: document.getElementById('loginPassword').value,
        role: document.getElementById('loginRole').value
    };
    
    try {
        const response = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(loginData)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            document.getElementById('authModal').style.display = 'none';
            checkAuth();
            showAlert('Login successful!', 'success');
        } else {
            showAlert(data.message || 'Login failed', 'danger');
        }
    } catch (error) {
        console.error('Login error:', error);
        showAlert('Login failed. Please try again.', 'danger');
    }
}

async function handleRegister(e) {
    e.preventDefault();
    
    const role = document.getElementById('registerRole').value;
    let registerData = {
        name: document.getElementById('registerName').value,
        email: document.getElementById('registerEmail').value,
        password: document.getElementById('registerPassword').value,
        role: role
    };
    
    if (role === 'student') {
        registerData.rollNo = document.getElementById('registerRollNo').value;
        registerData.phone = document.getElementById('registerPhone').value;
    } else if (role === 'teacher') {
        registerData.phone = document.getElementById('registerTeacherPhone').value;
    }
    
    try {
        const response = await fetch(`${API_BASE}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(registerData)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            document.getElementById('authModal').style.display = 'none';
            showAlert('Registration successful! Please login.', 'success');
        } else {
            showAlert(data.message || 'Registration failed', 'danger');
        }
    } catch (error) {
        console.error('Registration error:', error);
        showAlert('Registration failed. Please try again.', 'danger');
    }
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    document.getElementById('loginBtn').style.display = 'block';
    document.getElementById('registerBtn').style.display = 'block';
    document.getElementById('userMenu').style.display = 'none';
    showAlert('Logged out successfully', 'success');
}