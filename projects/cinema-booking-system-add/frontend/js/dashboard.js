// Dashboard Management - Corrected Version
class DashboardManager {
    constructor() {
        this.currentUser = null;
        this.currentTab = 'overview';
        this.init();
    }

    init() {
        this.checkAuthentication();
    }

    checkAuthentication() {
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');
        
        if (!token || !userData) {
            window.location.href = 'login.html';
            return;
        }
        
        try {
            this.currentUser = JSON.parse(userData);
            cinemaSystem.updateUIForAuth();
            this.loadDashboard();
        } catch (error) {
            console.error('Error parsing user data:', error);
            window.location.href = 'login.html';
        }
    }

    loadDashboard() {
        const container = document.getElementById('dashboardContainer');
        
        if (!container) {
            console.error('Dashboard container not found');
            return;
        }

        if (this.currentUser.role === 'admin') {
            this.loadAdminDashboard();
        } else {
            this.loadUserDashboard();
        }
    }

    loadUserDashboard() {
        const container = document.getElementById('dashboardContainer');
        container.innerHTML = `
            <div class="dashboard-header">
                <h1>User Dashboard</h1>
                <p>Welcome back, ${this.currentUser.name}! <span class="role-badge">User</span></p>
            </div>

            <div class="user-stats">
                <div class="stat-card">
                    <span class="stat-number" id="totalBookings">0</span>
                    <span class="stat-label">Total Bookings</span>
                </div>
                <div class="stat-card">
                    <span class="stat-number" id="pendingBookings">0</span>
                    <span class="stat-label">Pending</span>
                </div>
            </div>

            <div class="quick-actions">
                <button class="action-btn" onclick="window.location.href='movies.html'">
                    Book New Tickets
                </button>
                <button class="action-btn" onclick="window.location.href='cancellation.html'">
                    Cancel Booking
                </button>
            </div>

            <div class="recent-bookings">
                <h3>Recent Bookings</h3>
                <div id="bookingsList">
                    <div class="loading">
                        <div class="spinner"></div>
                        <p>Loading bookings...</p>
                    </div>
                </div>
            </div>
        `;

        this.loadUserData();
    }

    loadAdminDashboard() {
        const container = document.getElementById('dashboardContainer');
        container.innerHTML = `
            <div class="dashboard-header">
                <h1>Admin Dashboard</h1>
                <p>Welcome back, ${this.currentUser.name}! <span class="role-badge">Administrator</span></p>
            </div>

            <div class="admin-stats">
                <div class="stat-card">
                    <span class="stat-number" id="totalUsers">0</span>
                    <span class="stat-label">Total Users</span>
                </div>
                <div class="stat-card">
                    <span class="stat-number" id="totalMovies">0</span>
                    <span class="stat-label">Movies</span>
                </div>
                <div class="stat-card">
                    <span class="stat-number" id="totalBookings">0</span>
                    <span class="stat-label">Total Bookings</span>
                </div>
                <div class="stat-card">
                    <span class="stat-number" id="revenue">$0</span>
                    <span class="stat-label">Revenue</span>
                </div>
            </div>

            <div class="quick-actions">
                <button class="action-btn" onclick="dashboardManager.showAddMovieForm()">
                    Add New Movie
                </button>
                <button class="action-btn" onclick="dashboardManager.viewAllBookings()">
                    View All Bookings
                </button>
                <button class="action-btn" onclick="dashboardManager.manageUsers()">
                    Manage Users
                </button>
            </div>

            <div class="recent-activity">
                <h3>Recent Activity</h3>
                <div id="recentActivity">
                    <p>No recent activity</p>
                </div>
            </div>
        `;

        this.loadAdminData();
    }

    async loadUserData() {
        try {
            // Demo data
            const userStats = {
                totalBookings: 3,
                pendingBookings: 1
            };

            const recentBookings = [
                {
                    id: 'BK001',
                    movie: 'Avengers: Endgame',
                    date: '2024-01-15',
                    time: '18:00',
                    seats: ['A1', 'A2'],
                    total: 24,
                    status: 'confirmed'
                },
                {
                    id: 'BK002',
                    movie: 'The Batman',
                    date: '2024-01-20',
                    time: '20:00',
                    seats: ['B5'],
                    total: 12,
                    status: 'pending'
                }
            ];

            document.getElementById('totalBookings').textContent = userStats.totalBookings;
            document.getElementById('pendingBookings').textContent = userStats.pendingBookings;

            const bookingsList = document.getElementById('bookingsList');
            bookingsList.innerHTML = recentBookings.map(booking => `
                <div class="booking-item">
                    <div>
                        <strong>${booking.movie}</strong>
                        <div>${booking.date} at ${booking.time}</div>
                        <div>Seats: ${booking.seats.join(', ')}</div>
                    </div>
                    <div>
                        <div>$${booking.total}</div>
                        <span class="booking-status status-${booking.status}">
                            ${booking.status}
                        </span>
                    </div>
                </div>
            `).join('');

        } catch (error) {
            console.error('Error loading user data:', error);
            cinemaSystem.showNotification('Error loading dashboard data', 'error');
        }
    }

    async loadAdminData() {
        try {
            // Demo data
            const adminStats = {
                totalUsers: 150,
                totalMovies: 25,
                totalBookings: 489,
                revenue: 5868
            };

            document.getElementById('totalUsers').textContent = adminStats.totalUsers;
            document.getElementById('totalMovies').textContent = adminStats.totalMovies;
            document.getElementById('totalBookings').textContent = adminStats.totalBookings;
            document.getElementById('revenue').textContent = `$${adminStats.revenue}`;

        } catch (error) {
            console.error('Error loading admin data:', error);
            cinemaSystem.showNotification('Error loading admin data', 'error');
        }
    }

    showAddMovieForm() {
        cinemaSystem.showNotification('Add movie feature coming soon!', 'info');
    }

    viewAllBookings() {
        cinemaSystem.showNotification('View all bookings feature coming soon!', 'info');
    }

    manageUsers() {
        cinemaSystem.showNotification('User management feature coming soon!', 'info');
    }
}

// Initialize dashboard manager
const dashboardManager = new DashboardManager();