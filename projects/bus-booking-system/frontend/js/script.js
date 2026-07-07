// Global variables
let currentUser = null;
let selectedBus = null;
let selectedSeats = [];
let additionalFacilities = 0;

// API Base URL
const API_BASE = window.location.origin + '/api';

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Navigation event listeners
    document.getElementById('home-link').addEventListener('click', () => showSection('home-section'));
    document.getElementById('bookings-link').addEventListener('click', () => {
        if (currentUser) {
            loadUserBookings();
            showSection('bookings-section');
        } else {
            showNotification('Please login to view your bookings', 'error');
            showSection('login-section');
        }
    });
    document.getElementById('dashboard-link').addEventListener('click', () => {
        if (currentUser) {
            loadDashboard();
            showSection('dashboard-section');
        } else {
            showNotification('Please login to access dashboard', 'error');
            showSection('login-section');
        }
    });
    document.getElementById('login-link').addEventListener('click', () => showSection('login-section'));
    document.getElementById('register-link').addEventListener('click', () => showSection('register-section'));
    document.getElementById('logout-link').addEventListener('click', logout);
    
    // Form event listeners
    document.getElementById('search-form').addEventListener('submit', searchBuses);
    document.getElementById('login-form').addEventListener('submit', login);
    document.getElementById('register-form').addEventListener('submit', register);
    document.getElementById('confirm-booking').addEventListener('click', confirmBooking);
    
    // Modal event listeners
    document.getElementById('add-bus-btn').addEventListener('click', () => {
        document.getElementById('add-bus-modal').style.display = 'block';
    });
    
    document.querySelector('.close').addEventListener('click', () => {
        document.getElementById('add-bus-modal').style.display = 'none';
    });
    
    document.getElementById('add-bus-form').addEventListener('submit', addBus);
    document.getElementById('view-bookings-btn').addEventListener('click', loadAllBookings);
    document.getElementById('view-buses-btn').addEventListener('click', loadAllBuses);
    
    // Navigation links between login/register
    document.getElementById('show-register').addEventListener('click', () => showSection('register-section'));
    document.getElementById('show-login').addEventListener('click', () => showSection('login-section'));
    
    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
        const modal = document.getElementById('add-bus-modal');
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });
    
    // Set minimum date to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('date').min = today;
    document.getElementById('bus-date').min = today;
    
    // Check if user is already logged in
    checkLoginStatus();
}

// Show specific section
function showSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Show the requested section
    document.getElementById(sectionId).classList.add('active');
    
    // Scroll to top
    window.scrollTo(0, 0);
}

// Check login status
async function checkLoginStatus() {
    const token = localStorage.getItem('token');
    if (token) {
        try {
            showLoading(true);
            const response = await fetch(`${API_BASE}/auth/verify`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            
            if (response.ok) {
                const data = await response.json();
                currentUser = data.user;
                updateNavigation();
                showNotification(`Welcome back, ${currentUser.name}!`, 'success');
            } else {
                throw new Error('Invalid token');
            }
        } catch (error) {
            console.error('Token verification failed:', error);
            localStorage.removeItem('token');
        } finally {
            showLoading(false);
        }
    }
}

// Update navigation based on login status
function updateNavigation() {
    const loginLink = document.getElementById('login-link');
    const registerLink = document.getElementById('register-link');
    const logoutLink = document.getElementById('logout-link');
    const dashboardLink = document.getElementById('dashboard-link');
    const bookingsLink = document.getElementById('bookings-link');
    
    if (currentUser) {
        loginLink.style.display = 'none';
        registerLink.style.display = 'none';
        logoutLink.style.display = 'block';
        dashboardLink.style.display = 'block';
        bookingsLink.style.display = 'block';
        
        if (currentUser.role === 'admin') {
            dashboardLink.textContent = 'Admin Dashboard';
        } else {
            dashboardLink.textContent = 'My Dashboard';
        }
    } else {
        loginLink.style.display = 'block';
        registerLink.style.display = 'block';
        logoutLink.style.display = 'none';
        dashboardLink.style.display = 'none';
        bookingsLink.style.display = 'block';
    }
}

// Show loading spinner
function showLoading(show) {
    const spinner = document.getElementById('loading-spinner');
    spinner.style.display = show ? 'flex' : 'none';
}

// Show notification
function showNotification(message, type = 'info') {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = `notification ${type} show`;
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// Search buses
async function searchBuses(e) {
    e.preventDefault();
    
    const from = document.getElementById('from').value.trim();
    const to = document.getElementById('to').value.trim();
    const date = document.getElementById('date').value;
    
    if (!from || !to || !date) {
        showNotification('Please fill all search fields', 'error');
        return;
    }
    
    try {
        showLoading(true);
        const response = await fetch(`${API_BASE}/buses/search?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&date=${date}`);
        
        if (!response.ok) {
            throw new Error('Failed to search buses');
        }
        
        const buses = await response.json();
        displayBuses(buses);
    } catch (error) {
        console.error('Search error:', error);
        showNotification('Failed to search buses. Please try again.', 'error');
    } finally {
        showLoading(false);
    }
}

// Display buses
function displayBuses(buses) {
    const busList = document.getElementById('bus-list');
    
    if (buses.length === 0) {
        busList.innerHTML = '<div class="no-results">No buses found for your search criteria.</div>';
        return;
    }
    
    busList.innerHTML = buses.map(bus => `
        <div class="bus-item">
            <div class="bus-info">
                <h3>${bus.name}</h3>
                <p><strong>Route:</strong> ${bus.from} → ${bus.to}</p>
                <p><strong>Date:</strong> ${new Date(bus.date).toLocaleDateString()}</p>
                <p><strong>Time:</strong> ${bus.time}</p>
                <p><strong>Available Seats:</strong> ${bus.availableSeats}</p>
            </div>
            <div class="bus-actions">
                <p class="fare">₹${bus.fare}</p>
                <button class="btn-primary" onclick="selectBus('${bus._id}')" ${bus.availableSeats === 0 ? 'disabled' : ''}>
                    ${bus.availableSeats === 0 ? 'Sold Out' : 'Select Seats'}
                </button>
            </div>
        </div>
    `).join('');
}

// Select bus for booking
async function selectBus(busId) {
    if (!currentUser) {
        showNotification('Please login to book seats', 'error');
        showSection('login-section');
        return;
    }
    
    try {
        showLoading(true);
        const response = await fetch(`${API_BASE}/buses/${busId}`);
        
        if (!response.ok) {
            throw new Error('Failed to fetch bus details');
        }
        
        selectedBus = await response.json();
        showSeatSelection();
    } catch (error) {
        console.error('Bus selection error:', error);
        showNotification('Failed to load bus details', 'error');
    } finally {
        showLoading(false);
    }
}

// Show seat selection
function showSeatSelection() {
    document.getElementById('selected-bus-info').textContent = 
        `${selectedBus.name} | ${selectedBus.from} → ${selectedBus.to} | ${new Date(selectedBus.date).toLocaleDateString()} ${selectedBus.time}`;
    
    document.getElementById('base-fare').textContent = selectedBus.fare;
    document.getElementById('available-seats').textContent = selectedBus.availableSeats;
    
    renderSeatMap();
    showSection('seat-selection-section');
    
    // Reset selections
    selectedSeats = [];
    additionalFacilities = 0;
    updateBookingSummary();
    
    // Add facility change listeners
    document.querySelectorAll('.facility').forEach(checkbox => {
        checkbox.addEventListener('change', updateFacilitiesCost);
    });
}

// Render seat map
function renderSeatMap() {
    const seatMap = document.getElementById('seat-map');
    seatMap.innerHTML = '';
    
    for (let i = 1; i <= selectedBus.totalSeats; i++) {
        const seat = document.createElement('div');
        seat.className = `seat ${selectedBus.bookedSeats.includes(i) ? 'booked' : 'available'}`;
        seat.textContent = i;
        seat.dataset.seat = i;
        
        if (!selectedBus.bookedSeats.includes(i)) {
            seat.addEventListener('click', () => toggleSeatSelection(i, seat));
        }
        
        seatMap.appendChild(seat);
    }
}

// Toggle seat selection
function toggleSeatSelection(seatNumber, seatElement) {
    const index = selectedSeats.indexOf(seatNumber);
    
    if (index === -1) {
        // Select seat
        selectedSeats.push(seatNumber);
        seatElement.classList.add('selected');
    } else {
        // Deselect seat
        selectedSeats.splice(index, 1);
        seatElement.classList.remove('selected');
    }
    
    updateBookingSummary();
}

// Update facilities cost
function updateFacilitiesCost() {
    additionalFacilities = 0;
    document.querySelectorAll('.facility:checked').forEach(checkbox => {
        additionalFacilities += parseInt(checkbox.value);
    });
    updateBookingSummary();
}

// Update booking summary
function updateBookingSummary() {
    const baseFare = selectedSeats.length * selectedBus.fare;
    const totalCost = baseFare + additionalFacilities;
    
    document.getElementById('selected-seats').textContent = selectedSeats.length > 0 ? selectedSeats.join(', ') : 'None';
    document.getElementById('summary-base-fare').textContent = baseFare;
    document.getElementById('facilities-cost').textContent = additionalFacilities;
    document.getElementById('total-cost').textContent = totalCost;
}

// Confirm booking
async function confirmBooking() {
    if (selectedSeats.length === 0) {
        showNotification('Please select at least one seat', 'error');
        return;
    }
    
    try {
        showLoading(true);
        
        const bookingData = {
            busId: selectedBus._id,
            seats: selectedSeats,
            additionalFacilities: additionalFacilities,
            totalAmount: selectedSeats.length * selectedBus.fare + additionalFacilities
        };
        
        const response = await fetch(`${API_BASE}/bookings`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify(bookingData)
        });
        
        if (!response.ok) {
            throw new Error('Booking failed');
        }
        
        const booking = await response.json();
        showNotification(`Booking confirmed! Total: ₹${booking.totalAmount}`, 'success');
        
        // Reset and go to bookings
        selectedSeats = [];
        additionalFacilities = 0;
        loadUserBookings();
        showSection('bookings-section');
        
    } catch (error) {
        console.error('Booking error:', error);
        showNotification('Booking failed. Please try again.', 'error');
    } finally {
        showLoading(false);
    }
}

// Login function
async function login(e) {
    e.preventDefault();
    
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    try {
        showLoading(true);
        const response = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            localStorage.setItem('token', data.token);
            currentUser = data.user;
            updateNavigation();
            showNotification(`Welcome back, ${currentUser.name}!`, 'success');
            showSection('home-section');
            document.getElementById('login-form').reset();
        } else {
            throw new Error(data.message || 'Login failed');
        }
    } catch (error) {
        console.error('Login error:', error);
        showNotification(error.message, 'error');
    } finally {
        showLoading(false);
    }
}

// Register function
async function register(e) {
    e.preventDefault();
    
    const name = document.getElementById('reg-name').value;
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;
    const phone = document.getElementById('reg-phone').value;
    
    if (password.length < 6) {
        showNotification('Password must be at least 6 characters long', 'error');
        return;
    }
    
    try {
        showLoading(true);
        const response = await fetch(`${API_BASE}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, email, password, phone })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showNotification('Registration successful! Please login.', 'success');
            document.getElementById('register-form').reset();
            showSection('login-section');
        } else {
            throw new Error(data.message || 'Registration failed');
        }
    } catch (error) {
        console.error('Registration error:', error);
        showNotification(error.message, 'error');
    } finally {
        showLoading(false);
    }
}

// Logout function
function logout() {
    localStorage.removeItem('token');
    currentUser = null;
    updateNavigation();
    showNotification('Logged out successfully', 'info');
    showSection('home-section');
}

// Load user bookings
async function loadUserBookings() {
    if (!currentUser) return;
    
    try {
        showLoading(true);
        const response = await fetch(`${API_BASE}/bookings/user`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        
        if (!response.ok) {
            throw new Error('Failed to load bookings');
        }
        
        const bookings = await response.json();
        displayUserBookings(bookings);
    } catch (error) {
        console.error('Load bookings error:', error);
        showNotification('Failed to load bookings', 'error');
    } finally {
        showLoading(false);
    }
}

// Display user bookings
function displayUserBookings(bookings) {
    const bookingsList = document.getElementById('bookings-list');
    
    if (bookings.length === 0) {
        bookingsList.innerHTML = '<div class="no-results">No bookings found.</div>';
        return;
    }
    
    bookingsList.innerHTML = bookings.map(booking => `
        <div class="booking-item">
            <h3>${booking.bus.name}</h3>
            <p><strong>Route:</strong> ${booking.bus.from} → ${booking.bus.to}</p>
            <p><strong>Date & Time:</strong> ${new Date(booking.bus.date).toLocaleDateString()} ${booking.bus.time}</p>
            <p><strong>Seats:</strong> ${booking.seats.join(', ')}</p>
            <p><strong>Total Amount:</strong> ₹${booking.totalAmount}</p>
            <p><strong>Status:</strong> <span class="status ${booking.status}">${booking.status}</span></p>
            <p><strong>Booking ID:</strong> ${booking._id}</p>
        </div>
    `).join('');
}

// Load dashboard
async function loadDashboard() {
    if (!currentUser) return;
    
    try {
        showLoading(true);
        
        if (currentUser.role === 'admin') {
            await loadAdminDashboard();
            document.getElementById('admin-dashboard').style.display = 'block';
            document.getElementById('user-dashboard').style.display = 'none';
        } else {
            await loadUserDashboard();
            document.getElementById('user-dashboard').style.display = 'block';
            document.getElementById('admin-dashboard').style.display = 'none';
        }
    } catch (error) {
        console.error('Dashboard load error:', error);
        showNotification('Failed to load dashboard', 'error');
    } finally {
        showLoading(false);
    }
}

// Load user dashboard
async function loadUserDashboard() {
    const response = await fetch(`${API_BASE}/bookings/user/stats`, {
        headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
    });
    
    if (response.ok) {
        const stats = await response.json();
        document.getElementById('user-total-bookings').textContent = stats.totalBookings;
        document.getElementById('user-active-bookings').textContent = stats.activeBookings;
        document.getElementById('user-total-spent').textContent = `₹${stats.totalSpent}`;
        
        // Load recent bookings
        const bookingsResponse = await fetch(`${API_BASE}/bookings/user/recent`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        
        if (bookingsResponse.ok) {
            const recentBookings = await bookingsResponse.json();
            displayRecentBookings(recentBookings);
        }
    }
}

// Display recent bookings
function displayRecentBookings(bookings) {
    const container = document.getElementById('user-recent-bookings');
    
    if (bookings.length === 0) {
        container.innerHTML = '<div class="no-results">No recent bookings.</div>';
        return;
    }
    
    container.innerHTML = bookings.map(booking => `
        <div class="booking-item">
            <h3>${booking.bus.name}</h3>
            <p><strong>Route:</strong> ${booking.bus.from} → ${booking.bus.to}</p>
            <p><strong>Seats:</strong> ${booking.seats.join(', ')}</p>
            <p><strong>Amount:</strong> ₹${booking.totalAmount}</p>
        </div>
    `).join('');
}

// Load admin dashboard
async function loadAdminDashboard() {
    const response = await fetch(`${API_BASE}/auth/admin/stats`, {
        headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
    });
    
    if (response.ok) {
        const stats = await response.json();
        document.getElementById('total-users').textContent = stats.totalUsers;
        document.getElementById('total-buses').textContent = stats.totalBuses;
        document.getElementById('total-bookings').textContent = stats.totalBookings;
        document.getElementById('total-revenue').textContent = `₹${stats.totalRevenue}`;
    }
}

// Add new bus (admin only)
async function addBus(e) {
    e.preventDefault();
    
    if (!currentUser || currentUser.role !== 'admin') {
        showNotification('Access denied', 'error');
        return;
    }
    
    const busData = {
        name: document.getElementById('bus-name').value,
        from: document.getElementById('bus-from').value,
        to: document.getElementById('bus-to').value,
        date: document.getElementById('bus-date').value,
        time: document.getElementById('bus-time').value,
        fare: parseInt(document.getElementById('bus-fare').value),
        totalSeats: parseInt(document.getElementById('bus-seats').value)
    };
    
    try {
        showLoading(true);
        const response = await fetch(`${API_BASE}/buses`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify(busData)
        });
        
        if (response.ok) {
            showNotification('Bus added successfully!', 'success');
            document.getElementById('add-bus-form').reset();
            document.getElementById('add-bus-modal').style.display = 'none';
            loadAdminDashboard(); // Refresh stats
        } else {
            throw new Error('Failed to add bus');
        }
    } catch (error) {
        console.error('Add bus error:', error);
        showNotification('Failed to add bus', 'error');
    } finally {
        showLoading(false);
    }
}

// Load all bookings (admin only)
async function loadAllBookings() {
    if (!currentUser || currentUser.role !== 'admin') {
        showNotification('Access denied', 'error');
        return;
    }
    
    try {
        showLoading(true);
        const response = await fetch(`${API_BASE}/bookings`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        
        if (response.ok) {
            const bookings = await response.json();
            displayAllBookings(bookings);
        } else {
            throw new Error('Failed to load bookings');
        }
    } catch (error) {
        console.error('Load all bookings error:', error);
        showNotification('Failed to load bookings', 'error');
    } finally {
        showLoading(false);
    }
}

// Display all bookings
function displayAllBookings(bookings) {
    const adminContent = document.getElementById('admin-content');
    
    if (bookings.length === 0) {
        adminContent.innerHTML = '<div class="no-results">No bookings found.</div>';
        return;
    }
    
    adminContent.innerHTML = `
        <h3>All Bookings</h3>
        <div class="bookings-grid">
            ${bookings.map(booking => `
                <div class="booking-item">
                    <h3>${booking.bus.name}</h3>
                    <p><strong>User:</strong> ${booking.user.name} (${booking.user.email})</p>
                    <p><strong>Route:</strong> ${booking.bus.from} → ${booking.bus.to}</p>
                    <p><strong>Date:</strong> ${new Date(booking.bus.date).toLocaleDateString()}</p>
                    <p><strong>Seats:</strong> ${booking.seats.join(', ')}</p>
                    <p><strong>Amount:</strong> ₹${booking.totalAmount}</p>
                    <p><strong>Status:</strong> ${booking.status}</p>
                </div>
            `).join('')}
        </div>
    `;
}

// Load all buses (admin only)
async function loadAllBuses() {
    if (!currentUser || currentUser.role !== 'admin') {
        showNotification('Access denied', 'error');
        return;
    }
    
    try {
        showLoading(true);
        const response = await fetch(`${API_BASE}/buses`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        
        if (response.ok) {
            const buses = await response.json();
            displayAllBuses(buses);
        } else {
            throw new Error('Failed to load buses');
        }
    } catch (error) {
        console.error('Load all buses error:', error);
        showNotification('Failed to load buses', 'error');
    } finally {
        showLoading(false);
    }
}

// Display all buses
function displayAllBuses(buses) {
    const adminContent = document.getElementById('admin-content');
    
    if (buses.length === 0) {
        adminContent.innerHTML = '<div class="no-results">No buses found.</div>';
        return;
    }
    
    adminContent.innerHTML = `
        <h3>All Buses</h3>
        <div class="bus-list">
            ${buses.map(bus => `
                <div class="bus-item">
                    <div class="bus-info">
                        <h3>${bus.name}</h3>
                        <p><strong>Route:</strong> ${bus.from} → ${bus.to}</p>
                        <p><strong>Date:</strong> ${new Date(bus.date).toLocaleDateString()} ${bus.time}</p>
                        <p><strong>Fare:</strong> ₹${bus.fare}</p>
                        <p><strong>Seats:</strong> ${bus.availableSeats}/${bus.totalSeats} available</p>
                    </div>
                    <div class="bus-actions">
                        <button class="btn-primary" onclick="editBus('${bus._id}')">Edit</button>
                        <button class="btn-danger" onclick="deleteBus('${bus._id}')">Delete</button>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

// Edit bus (placeholder)
function editBus(busId) {
    showNotification('Edit functionality coming soon!', 'info');
}

// Delete bus (placeholder)
function deleteBus(busId) {
    if (confirm('Are you sure you want to delete this bus?')) {
        showNotification('Delete functionality coming soon!', 'info');
    }
}