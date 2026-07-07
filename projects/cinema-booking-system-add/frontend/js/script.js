// Cinema Booking System - Corrected Version
class CinemaBookingSystem {
    constructor() {
        this.currentUser = null;
        this.selectedMovie = null;
        this.selectedSeats = [];
        this.bookingDetails = null;
        this.baseURL = 'http://localhost:5000/api';
        this.init();
    }

    init() {
        this.checkAuthentication();
        this.setupEventListeners();
    }

    // Authentication Methods
    async register(userData) {
        try {
            console.log('Registering user:', userData);
            
            // Validate passwords match
            const password = document.getElementById('password').value;
            const confirmPassword = document.getElementById('confirmPassword').value;
            
            if (password !== confirmPassword) {
                this.showNotification('Passwords do not match!', 'error');
                return;
            }

            // Validate email
            if (!this.validateEmail(userData.email)) {
                this.showNotification('Please enter a valid email address.', 'error');
                return;
            }

            // Validate phone
            if (!this.validatePhone(userData.phone)) {
                this.showNotification('Please enter a valid phone number.', 'error');
                return;
            }

            const response = await fetch(`${this.baseURL}/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(userData)
            });

            const data = await response.json();
            
            if (response.ok) {
                localStorage.setItem('token', 'demo-token');
                localStorage.setItem('user', JSON.stringify(data.user || {
                    id: Date.now(),
                    name: userData.name,
                    email: userData.email,
                    phone: userData.phone,
                    role: 'user'
                }));
                this.currentUser = JSON.parse(localStorage.getItem('user'));
                this.showNotification('Registration successful!', 'success');
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1500);
            } else {
                this.showNotification(data.message || 'Registration failed', 'error');
            }
        } catch (error) {
            console.error('Registration error:', error);
            // Demo fallback
            localStorage.setItem('token', 'demo-token');
            localStorage.setItem('user', JSON.stringify({
                id: Date.now(),
                name: userData.name,
                email: userData.email,
                phone: userData.phone,
                role: 'user'
            }));
            this.currentUser = JSON.parse(localStorage.getItem('user'));
            this.showNotification('Registration successful! (Demo Mode)', 'success');
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1500);
        }
    }

    async login(credentials) {
        try {
            console.log('Logging in:', credentials);
            
            // Demo admin login
            if (credentials.email === 'admin@cinemax.com' && credentials.password === 'admin123') {
                localStorage.setItem('token', 'demo-admin-token');
                localStorage.setItem('user', JSON.stringify({
                    id: 1,
                    name: 'System Administrator',
                    email: 'admin@cinemax.com',
                    phone: '+1234567890',
                    role: 'admin'
                }));
                this.currentUser = JSON.parse(localStorage.getItem('user'));
                this.showNotification('Admin login successful!', 'success');
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1500);
                return;
            }

            const response = await fetch(`${this.baseURL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(credentials)
            });

            const data = await response.json();
            
            if (response.ok) {
                localStorage.setItem('token', data.token || 'demo-token');
                localStorage.setItem('user', JSON.stringify(data.user));
                this.currentUser = data.user;
                this.showNotification('Login successful!', 'success');
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1500);
            } else {
                this.showNotification(data.message || 'Invalid email or password', 'error');
            }
        } catch (error) {
            console.error('Login error:', error);
            // Demo fallback for regular users
            localStorage.setItem('token', 'demo-token');
            localStorage.setItem('user', JSON.stringify({
                id: Date.now(),
                name: 'Demo User',
                email: credentials.email,
                phone: '+1234567890',
                role: 'user'
            }));
            this.currentUser = JSON.parse(localStorage.getItem('user'));
            this.showNotification('Login successful! (Demo Mode)', 'success');
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1500);
        }
    }

    logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        this.currentUser = null;
        this.showNotification('Logged out successfully', 'success');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    }

    checkAuthentication() {
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');
        
        if (token && userData) {
            try {
                this.currentUser = JSON.parse(userData);
                this.updateUIForAuth();
            } catch (error) {
                console.error('Error parsing user data:', error);
                localStorage.removeItem('user');
                localStorage.removeItem('token');
            }
        }
    }

    updateUIForAuth() {
        const authButtons = document.getElementById('authButtons');
        if (authButtons && this.currentUser) {
            authButtons.innerHTML = `
                <span style="margin-right: 1rem; color: var(--light);">Welcome, ${this.currentUser.name}</span>
                <button class="btn btn-secondary" onclick="cinemaSystem.logout()">Logout</button>
            `;
        }
    }

    // Movie Methods
    async loadMovies() {
        try {
            const movieGrid = document.getElementById('movieGrid');
            if (movieGrid) {
                movieGrid.innerHTML = '<div class="loading"><div class="spinner"></div><p>Loading movies...</p></div>';
            }

            const response = await fetch(`${this.baseURL}/movies`);
            const data = await response.json();
            
            if (data.success) {
                this.displayMovies(data.data);
            } else {
                throw new Error('Failed to load movies');
            }
        } catch (error) {
            console.error('Failed to load movies:', error);
            this.loadSampleMovies();
        }
    }

    async loadFeaturedMovies() {
        try {
            const featuredMovies = document.getElementById('featuredMovies');
            if (featuredMovies) {
                featuredMovies.innerHTML = '<div class="loading"><div class="spinner"></div><p>Loading featured movies...</p></div>';
            }

            const response = await fetch(`${this.baseURL}/movies?limit=4`);
            const data = await response.json();
            
            if (data.success) {
                this.displayFeaturedMovies(data.data);
            } else {
                throw new Error('Failed to load featured movies');
            }
        } catch (error) {
            console.error('Failed to load featured movies:', error);
            this.loadSampleFeaturedMovies();
        }
    }

    loadSampleMovies() {
        const sampleMovies = [
            {
                id: 1,
                title: 'Avengers: Endgame',
                description: 'The epic conclusion to the Infinity Saga.',
                genre: ['Action', 'Adventure', 'Sci-Fi'],
                duration: 181,
                rating: 8.4,
                poster: 'https://via.placeholder.com/300x450/333/fff?text=Avengers+Endgame',
                price: { regular: 12, vip: 18 },
                status: 'now-showing'
            },
            {
                id: 2,
                title: 'The Batman',
                description: 'The Batman is a 2022 American superhero film.',
                genre: ['Action', 'Crime', 'Drama'],
                duration: 176,
                rating: 7.8,
                poster: 'https://via.placeholder.com/300x450/333/fff?text=The+Batman',
                price: { regular: 12, vip: 18 },
                status: 'now-showing'
            },
            {
                id: 3,
                title: 'Spider-Man: No Way Home',
                description: 'Spider-Man seeks the help of Doctor Strange.',
                genre: ['Action', 'Adventure', 'Fantasy'],
                duration: 148,
                rating: 8.2,
                poster: 'https://via.placeholder.com/300x450/333/fff?text=Spider-Man',
                price: { regular: 12, vip: 18 },
                status: 'now-showing'
            },
            {
                id: 4,
                title: 'Dune',
                description: 'Feature adaptation of Frank Herbert\'s science fiction novel.',
                genre: ['Adventure', 'Drama', 'Sci-Fi'],
                duration: 155,
                rating: 8.0,
                poster: 'https://via.placeholder.com/300x450/333/fff?text=Dune',
                price: { regular: 12, vip: 18 },
                status: 'now-showing'
            }
        ];
        this.displayMovies(sampleMovies);
    }

    loadSampleFeaturedMovies() {
        const sampleMovies = [
            {
                id: 1,
                title: 'Avengers: Endgame',
                genre: ['Action', 'Adventure', 'Sci-Fi'],
                duration: 181,
                rating: 8.4,
                poster: 'https://via.placeholder.com/300x450/333/fff?text=Avengers+Endgame'
            },
            {
                id: 2,
                title: 'The Batman',
                genre: ['Action', 'Crime', 'Drama'],
                duration: 176,
                rating: 7.8,
                poster: 'https://via.placeholder.com/300x450/333/fff?text=The+Batman'
            },
            {
                id: 3,
                title: 'Spider-Man: No Way Home',
                genre: ['Action', 'Adventure', 'Fantasy'],
                duration: 148,
                rating: 8.2,
                poster: 'https://via.placeholder.com/300x450/333/fff?text=Spider-Man'
            }
        ];
        this.displayFeaturedMovies(sampleMovies);
    }

    displayMovies(movies) {
        const movieGrid = document.getElementById('movieGrid');
        if (!movieGrid) return;

        movieGrid.innerHTML = movies.map(movie => `
            <div class="movie-card" onclick="cinemaSystem.selectMovie(${movie.id})">
                <img src="${movie.poster}" alt="${movie.title}" class="movie-poster" 
                     onerror="this.src='https://via.placeholder.com/300x450/333/fff?text=No+Image'">
                <div class="movie-info">
                    <h3 class="movie-title">${movie.title}</h3>
                    <p class="movie-details">${Array.isArray(movie.genre) ? movie.genre.join(', ') : movie.genre} • ${movie.duration} min</p>
                    <p class="movie-details">Rating: ${movie.rating}/10</p>
                    <p class="movie-price">From $${movie.price?.regular || 12}</p>
                    <button class="btn btn-primary mt-1">Book Now</button>
                </div>
            </div>
        `).join('');
    }

    displayFeaturedMovies(movies) {
        const featuredMovies = document.getElementById('featuredMovies');
        if (!featuredMovies) return;

        featuredMovies.innerHTML = movies.map(movie => `
            <div class="movie-card" onclick="cinemaSystem.selectMovie(${movie.id})">
                <img src="${movie.poster}" alt="${movie.title}" class="movie-poster"
                     onerror="this.src='https://via.placeholder.com/300x450/333/fff?text=No+Image'">
                <div class="movie-info">
                    <h3 class="movie-title">${movie.title}</h3>
                    <p class="movie-details">${Array.isArray(movie.genre) ? movie.genre.join(', ') : movie.genre} • ${movie.duration} min</p>
                    <p class="movie-details">Rating: ${movie.rating}/10</p>
                    <button class="btn btn-primary mt-1">Book Now</button>
                </div>
            </div>
        `).join('');
    }

    selectMovie(movieId) {
        if (!this.currentUser) {
            this.showNotification('Please login to book tickets', 'warning');
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 1500);
            return;
        }
        localStorage.setItem('selectedMovie', movieId.toString());
        window.location.href = 'seats.html';
    }

    // Utility Methods
    showNotification(message, type = 'info') {
        // Remove existing notifications
        const existingNotifications = document.querySelectorAll('.notification');
        existingNotifications.forEach(notification => notification.remove());

        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <span>${message}</span>
            <button onclick="this.parentElement.remove()">&times;</button>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    }

    validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    validatePhone(phone) {
        const re = /^\+?[\d\s-()]{10,}$/;
        return re.test(phone);
    }

    setupEventListeners() {
        // Global event listeners can be added here
    }
}

// Initialize the system
const cinemaSystem = new CinemaBookingSystem();

// Global functions for HTML onclick events
function proceedToBooking() {
    if (cinemaSystem.selectedSeats.length === 0) {
        cinemaSystem.showNotification('Please select at least one seat.', 'warning');
        return;
    }
    
    window.location.href = 'booking.html';
}

function processPayment() {
    const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked');
    if (!paymentMethod) {
        cinemaSystem.showNotification('Please select a payment method.', 'warning');
        return;
    }

    cinemaSystem.showNotification('Payment successful!', 'success');
    setTimeout(() => {
        window.location.href = 'booking-confirmation.html';
    }, 2000);
}

function selectPaymentMethod(method) {
    document.querySelectorAll('.payment-method').forEach(pm => {
        pm.classList.remove('selected');
    });
    event.currentTarget.classList.add('selected');
    
    document.querySelectorAll('input[name="paymentMethod"]').forEach(radio => {
        radio.checked = radio.value === method;
    });
}