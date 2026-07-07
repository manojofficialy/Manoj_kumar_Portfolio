// API Base URL
const API_BASE = 'http://localhost:5000/api';

// DOM Elements
const pages = document.querySelectorAll('.page');
const navLinks = document.querySelectorAll('.nav-link');
const modals = document.querySelectorAll('.modal');
const closeModalButtons = document.querySelectorAll('.close-modal');

// Navigation
navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const pageId = link.getAttribute('data-page');
        
        // Update active nav link
        navLinks.forEach(nav => nav.classList.remove('active'));
        link.classList.add('active');
        
        // Show selected page
        pages.forEach(page => page.classList.remove('active'));
        document.getElementById(pageId).classList.add('active');
        
        // Load page-specific data
        loadPageData(pageId);
    });
});

// Modal functionality
closeModalButtons.forEach(button => {
    button.addEventListener('click', () => {
        modals.forEach(modal => modal.style.display = 'none');
    });
});

// Close modal when clicking outside
window.addEventListener('click', (e) => {
    modals.forEach(modal => {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });
});

// Load page-specific data
function loadPageData(pageId) {
    switch(pageId) {
        case 'dashboard':
            loadDashboardData();
            break;
        case 'students':
            loadStudents();
            break;
        case 'teachers':
            loadTeachers();
            break;
        case 'companies':
            loadCompanies();
            break;
        case 'jobs':
            loadJobs();
            break;
        case 'applications':
            loadApplications();
            break;
    }
}

// Load dashboard data
async function loadDashboardData() {
    try {
        // In a real application, you would fetch these from your API
        const stats = {
            students: 150,
            teachers: 25,
            companies: 45,
            jobs: 32,
            applications: 280,
            placed: 89
        };

        const dashboardStats = document.getElementById('dashboardStats');
        dashboardStats.innerHTML = `
            <div class="dashboard-card">
                <i class="fas fa-user-graduate"></i>
                <h3>${stats.students}</h3>
                <p>Students</p>
            </div>
            <div class="dashboard-card">
                <i class="fas fa-chalkboard-teacher"></i>
                <h3>${stats.teachers}</h3>
                <p>Teachers</p>
            </div>
            <div class="dashboard-card">
                <i class="fas fa-building"></i>
                <h3>${stats.companies}</h3>
                <p>Companies</p>
            </div>
            <div class="dashboard-card">
                <i class="fas fa-briefcase"></i>
                <h3>${stats.jobs}</h3>
                <p>Active Jobs</p>
            </div>
            <div class="dashboard-card">
                <i class="fas fa-file-alt"></i>
                <h3>${stats.applications}</h3>
                <p>Applications</p>
            </div>
            <div class="dashboard-card">
                <i class="fas fa-check-circle"></i>
                <h3>${stats.placed}</h3>
                <p>Students Placed</p>
            </div>
        `;

        // Load recent jobs
        await loadRecentJobs();
    } catch (error) {
        console.error('Error loading dashboard data:', error);
        showAlert('Error loading dashboard data', 'danger');
    }
}

// Load recent jobs for dashboard
async function loadRecentJobs() {
    try {
        const response = await fetch(`${API_BASE}/jobs/recent`);
        const jobs = await response.json();
        
        const recentJobsContainer = document.getElementById('recentJobs');
        if (jobs.length === 0) {
            recentJobsContainer.innerHTML = '<p>No recent job postings</p>';
            return;
        }
        
        recentJobsContainer.innerHTML = jobs.map(job => `
            <div class="card job-card" style="margin-bottom: 1rem;">
                <h3>${job.position}</h3>
                <p class="company">${job.company.name}</p>
                <p>${job.description}</p>
                <div class="details">
                    <div>
                        <p><strong>Pay Rate:</strong> ${job.payRate}</p>
                        <p><strong>Last Date:</strong> ${new Date(job.lastDate).toLocaleDateString()}</p>
                    </div>
                    <div>
                        <p><strong>Applicants:</strong> ${job.currentApplicants}/${job.maxApplicants}</p>
                        <button class="btn btn-primary" onclick="viewJob(${job.id})">View Details</button>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading recent jobs:', error);
        document.getElementById('recentJobs').innerHTML = '<p>Error loading recent jobs</p>';
    }
}

// View job details
function viewJob(jobId) {
    // Navigate to jobs page and show job details
    document.querySelector('[data-page="jobs"]').click();
    // In a complete implementation, you would highlight or show details for this specific job
}

// Show alert message
function showAlert(message, type = 'success') {
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;
    
    document.querySelector('main').insertBefore(alert, document.querySelector('main').firstChild);
    
    setTimeout(() => {
        alert.remove();
    }, 5000);
}

// Check authentication status
function checkAuth() {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    
    if (token && user) {
        document.getElementById('loginBtn').style.display = 'none';
        document.getElementById('registerBtn').style.display = 'none';
        document.getElementById('userMenu').style.display = 'flex';
        document.getElementById('userName').textContent = JSON.parse(user).name;
    }
}

// Initialize the application
function init() {
    checkAuth();
    loadDashboardData();
}

// Run initialization when DOM is loaded
document.addEventListener('DOMContentLoaded', init);