// Booking System JavaScript

document.addEventListener('DOMContentLoaded', function() {
    initializeBookingSystem();
});

function initializeBookingSystem() {
    // Set minimum date for booking to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('date').setAttribute('min', today);
    
    // Initialize date to today
    document.getElementById('date').value = today;
    
    // Load popular routes
    loadPopularRoutes();
    
    // Setup booking event listeners
    setupBookingEventListeners();
}

function setupBookingEventListeners() {
    // Search trains button
    const searchBtn = document.getElementById('search-trains');
    if (searchBtn) {
        searchBtn.addEventListener('click', function(e) {
            e.preventDefault();
            searchTrains();
        });
    }
    
    // Enter key support in search form
    const bookingInputs = document.querySelectorAll('.booking-form input, .booking-form select');
    bookingInputs.forEach(input => {
        input.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                searchTrains();
            }
        });
    });
    
    // Popular routes quick selection
    document.querySelectorAll('.popular-route').forEach(route => {
        route.addEventListener('click', function() {
            const from = this.getAttribute('data-from');
            const to = this.getAttribute('data-to');
            
            document.getElementById('from').value = from;
            document.getElementById('to').value = to;
            
            searchTrains();
        });
    });
}

// Search trains based on user input
async function searchTrains() {
    const from = document.getElementById('from').value.trim();
    const to = document.getElementById('to').value.trim();
    const date = document.getElementById('date').value;
    const trainClass = document.getElementById('class').value;
    
    // Basic validation
    if (!from || !to) {
        alert('Please enter both departure and arrival stations.');
        return;
    }
    
    if (!date) {
        alert('Please select a journey date.');
        return;
    }
    
    // Show loading state
    const searchBtn = document.getElementById('search-trains');
    const originalText = searchBtn.textContent;
    searchBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Searching...';
    searchBtn.disabled = true;
    
    try {
        // In a real application, this would be an API call
        // For demo, we'll use simulated data with a delay
        const trains = await simulateAPISearch(from, to, date, trainClass);
        displayTrains(trains);
        
    } catch (error) {
        console.error('Search error:', error);
        alert('Error searching for trains. Please try again.');
    } finally {
        // Restore button state
        searchBtn.textContent = originalText;
        searchBtn.disabled = false;
    }
}

// Simulate API search with delay
function simulateAPISearch(from, to, date, trainClass) {
    return new Promise((resolve) => {
        setTimeout(() => {
            // Sample train data
            const allTrains = [
                {
                    id: 1,
                    name: "Express 2000",
                    number: "EXP2000",
                    from: from,
                    to: to,
                    departure: "08:00 AM",
                    arrival: "04:30 PM",
                    duration: "8h 30m",
                    classes: [
                        { class: "First Class", fare: 120, availableSeats: 15 },
                        { class: "Second Class", fare: 80, availableSeats: 32 }
                    ],
                    seats: 45
                },
                {
                    id: 2,
                    name: "Coastal Express",
                    number: "CEX1500",
                    from: from,
                    to: to,
                    departure: "09:15 AM",
                    arrival: "10:45 PM",
                    duration: "13h 30m",
                    classes: [
                        { class: "Sleeper", fare: 85, availableSeats: 8 },
                        { class: "Second Class", fare: 65, availableSeats: 24 }
                    ],
                    seats: 32
                },
                {
                    id: 3,
                    name: "Mountain Runner",
                    number: "MR3000",
                    from: from,
                    to: to,
                    departure: "11:30 AM",
                    arrival: "09:15 PM",
                    duration: "9h 45m",
                    classes: [
                        { class: "Second Class", fare: 65, availableSeats: 42 },
                        { class: "Sleeper", fare: 95, availableSeats: 16 }
                    ],
                    seats: 58
                }
            ];
            
            // Filter by class if specified
            let filteredTrains = allTrains;
            if (trainClass && trainClass !== 'all') {
                filteredTrains = allTrains.filter(train => 
                    train.classes.some(cls => 
                        cls.class.toLowerCase().includes(trainClass.toLowerCase())
                    )
                );
            }
            
            resolve(filteredTrains);
        }, 1000); // Simulate network delay
    });
}

// Display trains in the UI
function displayTrains(trains) {
    const trainsContainer = document.getElementById('trains-container');
    
    if (trains.length === 0) {
        trainsContainer.innerHTML = `
            <div class="no-trains">
                <i class="fas fa-train"></i>
                <h3>No trains found</h3>
                <p>We couldn't find any trains matching your search criteria.</p>
                <p>Please try different stations or dates.</p>
            </div>
        `;
        return;
    }
    
    trainsContainer.innerHTML = '';
    
    trains.forEach(train => {
        const trainCard = createTrainCard(train);
        trainsContainer.appendChild(trainCard);
    });
    
    // Scroll to trains section
    document.getElementById('trains').scrollIntoView({ 
        behavior: 'smooth' 
    });
}

// Create train card HTML
function createTrainCard(train) {
    const card = document.createElement('div');
    card.className = 'train-card';
    card.innerHTML = `
        <div class="train-header">
            <div class="train-name">${train.name}</div>
            <div class="train-number">${train.number}</div>
        </div>
        <div class="train-body">
            <div class="train-route">
                <div class="route-from">
                    <div class="route-time">${train.departure}</div>
                    <div class="route-station">${train.from}</div>
                </div>
                <div class="route-duration">
                    <div>${train.duration}</div>
                    <div class="route-line"></div>
                    <div>Direct</div>
                </div>
                <div class="route-to">
                    <div class="route-time">${train.arrival}</div>
                    <div class="route-station">${train.to}</div>
                </div>
            </div>
            
            <div class="train-classes">
                ${train.classes.map(cls => `
                    <div class="class-option">
                        <div class="class-info">
                            <span class="class-name">${cls.class}</span>
                            <span class="class-fare">$${cls.fare}</span>
                        </div>
                        <div class="class-availability">
                            <span class="seats-available">${cls.availableSeats} seats</span>
                            <button class="btn-primary btn-sm" 
                                    onclick="selectSeats(${train.id}, '${cls.class}', ${cls.fare})">
                                Select
                            </button>
                        </div>
                    </div>
                `).join('')}
            </div>
            
            <div class="train-actions">
                <button class="btn-secondary" onclick="viewTrainDetails(${train.id})">
                    <i class="fas fa-info-circle"></i> Details
                </button>
                <button class="btn-primary" onclick="quickBook(${train.id})">
                    <i class="fas fa-bolt"></i> Quick Book
                </button>
            </div>
        </div>
    `;
    
    return card;
}

// Load popular routes
function loadPopularRoutes() {
    const popularRoutes = [
        { from: 'New York', to: 'Chicago', frequency: '12 trains daily' },
        { from: 'Boston', to: 'Washington', frequency: '8 trains daily' },
        { from: 'Los Angeles', to: 'San Francisco', frequency: '6 trains daily' },
        { from: 'Miami', to: 'Orlando', frequency: '10 trains daily' }
    ];
    
    const container = document.getElementById('popular-routes');
    if (!container) return;
    
    container.innerHTML = popularRoutes.map(route => `
        <div class="popular-route" data-from="${route.from}" data-to="${route.to}">
            <div class="route-info">
                <strong>${route.from} → ${route.to}</strong>
                <span>${route.frequency}</span>
            </div>
            <i class="fas fa-chevron-right"></i>
        </div>
    `).join('');
}

// Select seats for booking
function selectSeats(trainId, trainClass, fare) {
    const user = JSON.parse(localStorage.getItem('user'));
    
    if (!user) {
        alert('Please login to book tickets.');
        document.getElementById('login-btn').click();
        return;
    }
    
    // Show seat selection modal
    showSeatSelectionModal(trainId, trainClass, fare);
}

// Quick book functionality
function quickBook(trainId) {
    const user = JSON.parse(localStorage.getItem('user'));
    
    if (!user) {
        alert('Please login to book tickets.');
        document.getElementById('login-btn').click();
        return;
    }
    
    // For quick book, use default values
    showBookingModal(trainId, 'Second Class', 1);
}

// View train details
function viewTrainDetails(trainId) {
    // In a real application, this would fetch detailed train information
    alert(`Viewing detailed information for train ID: ${trainId}`);
}

// Show seat selection modal
function showSeatSelectionModal(trainId, trainClass, fare) {
    // Create modal HTML
    const modalHTML = `
        <div id="seat-selection-modal" class="modal">
            <div class="modal-content">
                <span class="close">&times;</span>
                <h2>Select Passengers</h2>
                
                <div class="passenger-selection">
                    <div class="passenger-count">
                        <label>Number of Passengers:</label>
                        <div class="count-controls">
                            <button class="btn-secondary" onclick="updatePassengerCount(-1)">-</button>
                            <span id="passenger-count">1</span>
                            <button class="btn-secondary" onclick="updatePassengerCount(1)">+</button>
                        </div>
                    </div>
                    
                    <div id="passenger-details">
                        <!-- Passenger forms will be generated here -->
                    </div>
                    
                    <div class="booking-summary">
                        <h3>Booking Summary</h3>
                        <div class="summary-details">
                            <div class="summary-item">
                                <span>Train:</span>
                                <span id="summary-train">Express 2000</span>
                            </div>
                            <div class="summary-item">
                                <span>Class:</span>
                                <span>${trainClass}</span>
                            </div>
                            <div class="summary-item">
                                <span>Passengers:</span>
                                <span id="summary-passengers">1</span>
                            </div>
                            <div class="summary-item total">
                                <span>Total Fare:</span>
                                <span id="summary-total">$${fare}</span>
                            </div>
                        </div>
                    </div>
                    
                    <button class="btn-primary btn-block" onclick="proceedToBooking(${trainId}, '${trainClass}', ${fare})">
                        Proceed to Booking
                    </button>
                </div>
            </div>
        </div>
    `;
    
    // Add modal to page
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Initialize modal
    const modal = document.getElementById('seat-selection-modal');
    const closeBtn = modal.querySelector('.close');
    
    // Show modal
    modal.style.display = 'block';
    
    // Close modal events
    closeBtn.onclick = () => modal.remove();
    window.onclick = (e) => {
        if (e.target === modal) modal.remove();
    };
    
    // Generate passenger forms
    generatePassengerForms(1);
    updateBookingSummary(1, fare);
}

// Update passenger count
function updatePassengerCount(change) {
    const countElement = document.getElementById('passenger-count');
    let count = parseInt(countElement.textContent);
    
    count += change;
    
    // Validate count (1-6 passengers)
    if (count < 1) count = 1;
    if (count > 6) count = 6;
    
    countElement.textContent = count;
    
    // Regenerate passenger forms
    generatePassengerForms(count);
    
    // Update booking summary
    const fare = parseInt(document.getElementById('summary-total').textContent.replace('$', '')) / (count - change);
    updateBookingSummary(count, fare);
}

// Generate passenger forms
function generatePassengerForms(count) {
    const container = document.getElementById('passenger-details');
    container.innerHTML = '';
    
    for (let i = 1; i <= count; i++) {
        const passengerForm = `
            <div class="passenger-form">
                <h4>Passenger ${i}</h4>
                <div class="form-row">
                    <div class="form-group">
                        <label>Full Name</label>
                        <input type="text" placeholder="Enter full name" required>
                    </div>
                    <div class="form-group">
                        <label>Age</label>
                        <input type="number" min="1" max="120" placeholder="Age" required>
                    </div>
                    <div class="form-group">
                        <label>Gender</label>
                        <select required>
                            <option value="">Select</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>
                </div>
            </div>
        `;
        container.insertAdjacentHTML('beforeend', passengerForm);
    }
}

// Update booking summary
function updateBookingSummary(passengerCount, farePerPerson) {
    document.getElementById('summary-passengers').textContent = passengerCount;
    document.getElementById('summary-total').textContent = `$${passengerCount * farePerPerson}`;
}

// Proceed to booking
function proceedToBooking(trainId, trainClass, farePerPerson) {
    const passengerCount = parseInt(document.getElementById('passenger-count').textContent);
    const totalFare = passengerCount * farePerPerson;
    
    // Validate passenger details
    const passengerForms = document.querySelectorAll('.passenger-form');
    const passengers = [];
    
    for (let i = 0; i < passengerForms.length; i++) {
        const form = passengerForms[i];
        const name = form.querySelector('input[type="text"]').value;
        const age = form.querySelector('input[type="number"]').value;
        const gender = form.querySelector('select').value;
        
        if (!name || !age || !gender) {
            alert(`Please fill all details for Passenger ${i + 1}`);
            return;
        }
        
        passengers.push({
            name: name,
            age: parseInt(age),
            gender: gender
        });
    }
    
    // Close seat selection modal
    document.getElementById('seat-selection-modal').remove();
    
    // Show confirmation modal
    showBookingConfirmation(trainId, trainClass, passengers, totalFare);
}

// Show booking confirmation
function showBookingConfirmation(trainId, trainClass, passengers, totalFare) {
    const modalHTML = `
        <div id="booking-confirmation-modal" class="modal">
            <div class="modal-content">
                <span class="close">&times;</span>
                <h2>Confirm Booking</h2>
                
                <div class="booking-details">
                    <h3>Journey Details</h3>
                    <div class="detail-item">
                        <span>Train:</span>
                        <span>Express 2000 (EXP2000)</span>
                    </div>
                    <div class="detail-item">
                        <span>Class:</span>
                        <span>${trainClass}</span>
                    </div>
                    <div class="detail-item">
                        <span>Passengers:</span>
                        <span>${passengers.length}</span>
                    </div>
                    <div class="detail-item">
                        <span>Total Fare:</span>
                        <span class="fare">$${totalFare}</span>
                    </div>
                    
                    <h3>Passenger List</h3>
                    <div class="passenger-list">
                        ${passengers.map(passenger => `
                            <div class="passenger-item">
                                <span>${passenger.name}</span>
                                <span>${passenger.age} years, ${passenger.gender}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                <div class="confirmation-actions">
                    <button class="btn-secondary" onclick="this.closest('.modal').remove()">
                        Cancel
                    </button>
                    <button class="btn-success" onclick="confirmBooking(${trainId}, '${trainClass}', ${totalFare})">
                        <i class="fas fa-check"></i> Confirm Booking
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    const modal = document.getElementById('booking-confirmation-modal');
    const closeBtn = modal.querySelector('.close');
    
    modal.style.display = 'block';
    
    closeBtn.onclick = () => modal.remove();
    window.onclick = (e) => {
        if (e.target === modal) modal.remove();
    };
}

// Confirm booking (final step)
function confirmBooking(trainId, trainClass, totalFare) {
    // In a real application, this would make an API call to book the ticket
    console.log('Booking confirmed:', {
        trainId,
        trainClass,
        totalFare
    });
    
    // Show success message
    alert('Booking confirmed successfully! Your tickets have been booked.');
    
    // Close modal
    document.getElementById('booking-confirmation-modal').remove();
    
    // Redirect to my bookings page or show ticket
    // window.location.href = 'my-bookings.html';
}

// Real API integration function (for when backend is connected)
async function searchTrainsAPI(from, to, date, trainClass) {
    try {
        const params = new URLSearchParams({
            from: from,
            to: to,
            date: date,
            class: trainClass
        });
        
        const response = await fetch(`/api/trains?${params}`);
        
        if (!response.ok) {
            throw new Error('Failed to fetch trains');
        }
        
        return await response.json();
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// Real booking API function
async function bookTicketAPI(bookingData) {
    try {
        const user = JSON.parse(localStorage.getItem('user'));
        const token = localStorage.getItem('token');
        
        const response = await fetch('/api/tickets/book', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-auth-token': token
            },
            body: JSON.stringify(bookingData)
        });
        
        if (!response.ok) {
            throw new Error('Booking failed');
        }
        
        return await response.json();
    } catch (error) {
        console.error('Booking API Error:', error);
        throw error;
    }
}