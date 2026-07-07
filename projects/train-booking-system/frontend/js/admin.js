// Admin Panel JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Check if user is admin
    checkAdminAccess();
    
    // Initialize admin dashboard
    initializeAdminDashboard();
    
    // Setup event listeners
    setupAdminEventListeners();
});

// Check if user has admin access
function checkAdminAccess() {
    const user = JSON.parse(localStorage.getItem('user'));
    
    if (!user || user.role !== 'admin') {
        alert('Access denied. Admin privileges required.');
        window.location.href = 'index.html';
        return;
    }
}

// Initialize admin dashboard
function initializeAdminDashboard() {
    loadDashboardStats();
    loadRecentTickets();
    loadRevenueChart();
    
    // Load default section
    showSection('dashboard');
}

// Setup admin event listeners
function setupAdminEventListeners() {
    // Sidebar navigation
    document.querySelectorAll('.sidebar-nav a').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.getAttribute('data-section');
            showSection(section);
            
            // Update active state
            document.querySelectorAll('.sidebar-nav a').forEach(item => {
                item.classList.remove('active');
            });
            this.classList.add('active');
        });
    });
    
    // Search functionality
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(function() {
            const currentSection = document.querySelector('.admin-section.active').id;
            handleSearch(currentSection, this.value);
        }, 300));
    }
    
    // Logout button
    const logoutBtn = document.getElementById('admin-logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            localStorage.removeItem('user');
            window.location.href = 'index.html';
        });
    }
    
    // Date range filter for accounting
    const dateFilterBtn = document.getElementById('date-filter');
    if (dateFilterBtn) {
        dateFilterBtn.addEventListener('click', function() {
            const startDate = document.getElementById('start-date').value;
            const endDate = document.getElementById('end-date').value;
            loadAccountingData(startDate, endDate);
        });
    }
}

// Show specific admin section
function showSection(sectionName) {
    // Hide all sections
    document.querySelectorAll('.admin-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Show selected section
    const targetSection = document.getElementById(sectionName);
    if (targetSection) {
        targetSection.classList.add('active');
        
        // Load section-specific data
        switch(sectionName) {
            case 'dashboard':
                loadDashboardStats();
                break;
            case 'users':
                loadUsers();
                break;
            case 'trains':
                loadTrains();
                break;
            case 'tickets':
                loadTickets();
                break;
            case 'employees':
                loadEmployees();
                break;
            case 'accounting':
                loadAccountingData();
                break;
        }
    }
}

// Load dashboard statistics
async function loadDashboardStats() {
    try {
        const user = JSON.parse(localStorage.getItem('user'));
        const token = localStorage.getItem('token');
        
        const response = await fetch('/api/admin/dashboard', {
            headers: {
                'x-auth-token': token,
                'Content-Type': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error('Failed to load dashboard data');
        }
        
        const data = await response.json();
        
        // Update stats cards
        document.getElementById('total-users').textContent = data.stats.totalUsers;
        document.getElementById('total-trains').textContent = data.stats.totalTrains;
        document.getElementById('total-tickets').textContent = data.stats.totalTickets;
        document.getElementById('total-revenue').textContent = `$${data.stats.totalRevenue}`;
        
        // Update recent tickets table
        updateRecentTickets(data.recentTickets);
        
    } catch (error) {
        console.error('Error loading dashboard:', error);
        showNotification('Error loading dashboard data', 'error');
    }
}

// Load users with pagination
async function loadUsers(page = 1, search = '') {
    try {
        const token = localStorage.getItem('token');
        
        const response = await fetch(`/api/admin/users?page=${page}&limit=10&search=${search}`, {
            headers: {
                'x-auth-token': token
            }
        });
        
        if (!response.ok) {
            throw new Error('Failed to load users');
        }
        
        const data = await response.json();
        
        updateUsersTable(data.users);
        setupUsersPagination(data);
        
    } catch (error) {
        console.error('Error loading users:', error);
        showNotification('Error loading users', 'error');
    }
}

// Update users table
function updateUsersTable(users) {
    const tbody = document.querySelector('#users-table tbody');
    tbody.innerHTML = '';
    
    if (users.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">No users found</td></tr>';
        return;
    }
    
    users.forEach(user => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${user.name}</td>
            <td>${user.email}</td>
            <td>${user.phone}</td>
            <td>${new Date(user.createdAt).toLocaleDateString()}</td>
            <td>
                <span class="status-badge status-${user.status || 'active'}">
                    ${user.status || 'Active'}
                </span>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="btn-secondary btn-sm" onclick="viewUser('${user._id}')">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn-primary btn-sm" onclick="editUser('${user._id}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-danger btn-sm" onclick="deleteUser('${user._id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Load trains management
async function loadTrains() {
    try {
        const token = localStorage.getItem('token');
        
        const response = await fetch('/api/trains', {
            headers: {
                'x-auth-token': token
            }
        });
        
        if (!response.ok) {
            throw new Error('Failed to load trains');
        }
        
        const trains = await response.json();
        updateTrainsTable(trains);
        
    } catch (error) {
        console.error('Error loading trains:', error);
        showNotification('Error loading trains', 'error');
    }
}

// Update trains table
function updateTrainsTable(trains) {
    const tbody = document.querySelector('#trains-table tbody');
    tbody.innerHTML = '';
    
    if (trains.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center">No trains found</td></tr>';
        return;
    }
    
    trains.forEach(train => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${train.name}</td>
            <td>${train.number}</td>
            <td>${train.from} → ${train.to}</td>
            <td>${new Date(train.departure).toLocaleString()}</td>
            <td>${new Date(train.arrival).toLocaleString()}</td>
            <td>${train.duration}</td>
            <td>
                <span class="status-badge status-${train.status}">
                    ${train.status}
                </span>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="btn-primary btn-sm" onclick="editTrain('${train._id}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-danger btn-sm" onclick="deleteTrain('${train._id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Load tickets management
async function loadTickets(status = '') {
    try {
        const token = localStorage.getItem('token');
        
        const response = await fetch(`/api/admin/tickets?status=${status}`, {
            headers: {
                'x-auth-token': token
            }
        });
        
        if (!response.ok) {
            throw new Error('Failed to load tickets');
        }
        
        const data = await response.json();
        updateTicketsTable(data.tickets);
        
    } catch (error) {
        console.error('Error loading tickets:', error);
        showNotification('Error loading tickets', 'error');
    }
}

// Update tickets table
function updateTicketsTable(tickets) {
    const tbody = document.querySelector('#tickets-table tbody');
    tbody.innerHTML = '';
    
    if (tickets.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center">No tickets found</td></tr>';
        return;
    }
    
    tickets.forEach(ticket => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${ticket.pnr}</td>
            <td>${ticket.user.name}</td>
            <td>${ticket.train.name} (${ticket.train.number})</td>
            <td>${ticket.class}</td>
            <td>${ticket.passengers.length}</td>
            <td>$${ticket.fare}</td>
            <td>
                <span class="status-badge status-${ticket.status}">
                    ${ticket.status}
                </span>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="btn-secondary btn-sm" onclick="viewTicket('${ticket._id}')">
                        <i class="fas fa-eye"></i>
                    </button>
                    ${ticket.status === 'pending' ? `
                        <button class="btn-success btn-sm" onclick="updateTicketStatus('${ticket._id}', 'confirmed')">
                            <i class="fas fa-check"></i>
                        </button>
                    ` : ''}
                    <button class="btn-danger btn-sm" onclick="updateTicketStatus('${ticket._id}', 'cancelled')">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Load accounting data
async function loadAccountingData(startDate = '', endDate = '') {
    try {
        const token = localStorage.getItem('token');
        
        let url = '/api/admin/accounting';
        if (startDate && endDate) {
            url += `?startDate=${startDate}&endDate=${endDate}`;
        }
        
        const response = await fetch(url, {
            headers: {
                'x-auth-token': token
            }
        });
        
        if (!response.ok) {
            throw new Error('Failed to load accounting data');
        }
        
        const data = await response.json();
        updateAccountingDisplay(data);
        
    } catch (error) {
        console.error('Error loading accounting data:', error);
        showNotification('Error loading accounting data', 'error');
    }
}

// Update accounting display
function updateAccountingDisplay(data) {
    // Update total stats
    document.getElementById('total-revenue-accounting').textContent = `$${data.totalStats.totalRevenue || 0}`;
    document.getElementById('total-tickets-accounting').textContent = data.totalStats.totalTickets || 0;
    document.getElementById('average-fare').textContent = `$${Math.round(data.totalStats.averageFare || 0)}`;
    
    // Update revenue chart
    updateRevenueChart(data.revenueByDate);
    
    // Update top trains table
    updateTopTrainsTable(data.revenueByTrain);
}

// Update revenue chart
function updateRevenueChart(revenueData) {
    const ctx = document.getElementById('revenue-chart').getContext('2d');
    
    // Destroy existing chart if it exists
    if (window.revenueChart) {
        window.revenueChart.destroy();
    }
    
    const labels = revenueData.map(item => 
        `${item._id.month}/${item._id.day}`
    );
    
    const revenue = revenueData.map(item => item.revenue);
    
    window.revenueChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Daily Revenue',
                data: revenue,
                borderColor: '#3498db',
                backgroundColor: 'rgba(52, 152, 219, 0.1)',
                borderWidth: 2,
                fill: true
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: 'Revenue Trend'
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '$' + value;
                        }
                    }
                }
            }
        }
    });
}

// Utility functions
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <span>${message}</span>
        <button onclick="this.parentElement.remove()">&times;</button>
    `;
    
    // Add styles if not already added
    if (!document.querySelector('#notification-styles')) {
        const styles = document.createElement('style');
        styles.id = 'notification-styles';
        styles.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 1rem 1.5rem;
                border-radius: 4px;
                color: white;
                z-index: 10000;
                max-width: 300px;
                box-shadow: 0 4px 6px rgba(0,0,0,0.1);
                animation: slideIn 0.3s ease;
            }
            .notification-info { background-color: #3498db; }
            .notification-success { background-color: #27ae60; }
            .notification-error { background-color: #e74c3c; }
            .notification button {
                background: none;
                border: none;
                color: white;
                margin-left: 1rem;
                cursor: pointer;
            }
            @keyframes slideIn {
                from { transform: translateX(100%); }
                to { transform: translateX(0); }
            }
        `;
        document.head.appendChild(styles);
    }
    
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

// Placeholder functions for actions
function viewUser(userId) {
    showNotification(`View user ${userId}`, 'info');
}

function editUser(userId) {
    showNotification(`Edit user ${userId}`, 'info');
}

function deleteUser(userId) {
    if (confirm('Are you sure you want to delete this user?')) {
        showNotification(`Delete user ${userId}`, 'error');
    }
}

function editTrain(trainId) {
    showNotification(`Edit train ${trainId}`, 'info');
}

function deleteTrain(trainId) {
    if (confirm('Are you sure you want to delete this train?')) {
        showNotification(`Delete train ${trainId}`, 'error');
    }
}

function viewTicket(ticketId) {
    showNotification(`View ticket ${ticketId}`, 'info');
}

function updateTicketStatus(ticketId, status) {
    showNotification(`Update ticket ${ticketId} to ${status}`, 'success');
}