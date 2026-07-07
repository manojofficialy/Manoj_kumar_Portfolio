// Main JavaScript for Train Booking System

document.addEventListener('DOMContentLoaded', function() {
    // Mobile menu toggle
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger) {
        hamburger.addEventListener('click', function() {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
    }
    
    // Close mobile menu when clicking on a link
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });
    
    // Set minimum date for booking to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('date').setAttribute('min', today);
    
    // Load sample trains
    loadSampleTrains();
    
    // Search trains functionality
    document.getElementById('search-trains').addEventListener('click', function() {
        searchTrains();
    });
});

// Load sample trains data
function loadSampleTrains() {
    const trains = [
        {
            id: 1,
            name: "Express 2000",
            number: "EXP2000",
            from: "New York",
            to: "Chicago",
            departure: "08:00 AM",
            arrival: "04:30 PM",
            duration: "8h 30m",
            class: "First Class",
            fare: 120,
            seats: 45
        },
        {
            id: 2,
            name: "Coastal Express",
            number: "CEX1500",
            from: "Boston",
            to: "Miami",
            departure: "09:15 AM",
            arrival: "10:45 PM",
            duration: "13h 30m",
            class: "Sleeper",
            fare: 85,
            seats: 32
        },
        {
            id: 3,
            name: "Mountain Runner",
            number: "MR3000",
            from: "Denver",
            to: "Seattle",
            departure: "11:30 AM",
            arrival: "09:15 PM",
            duration: "9h 45m",
            class: "Second Class",
            fare: 65,
            seats: 58
        }
    ];
    
    displayTrains(trains);
}

// Display trains in the UI
function displayTrains(trains) {
    const trainsContainer = document.getElementById('trains-container');
    trainsContainer.innerHTML = '';
    
    if (trains.length === 0) {
        trainsContainer.innerHTML = '<p class="no-trains">No trains found for your search criteria.</p>';
        return;
    }
    
    trains.forEach(train => {
        const trainCard = document.createElement('div');
        trainCard.className = 'train-card';
        trainCard.innerHTML = `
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
                <div class="train-details">
                    <div class="detail-item">
                        <div class="detail-label">Class</div>
                        <div class="detail-value">${train.class}</div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-label">Seats</div>
                        <div class="detail-value">${train.seats} Available</div>
                    </div>
                </div>
                <div class="train-fare">$${train.fare}</div>
                <div class="train-actions">
                    <button class="btn-secondary" onclick="viewTrainDetails(${train.id})">View Details</button>
                    <button class="btn-primary" onclick="bookTrain(${train.id})">Book Now</button>
                </div>
            </div>
        `;
        trainsContainer.appendChild(trainCard);
    });
}

// Search trains based on user input
function searchTrains() {
    const from = document.getElementById('from').value.toLowerCase();
    const to = document.getElementById('to').value.toLowerCase();
    const date = document.getElementById('date').value;
    const trainClass = document.getElementById('class').value;
    
    // In a real application, this would be an API call
    // For now, we'll filter the sample data
    const allTrains = [
        {
            id: 1,
            name: "Express 2000",
            number: "EXP2000",
            from: "new york",
            to: "chicago",
            departure: "08:00 AM",
            arrival: "04:30 PM",
            duration: "8h 30m",
            class: "First Class",
            fare: 120,
            seats: 45
        },
        {
            id: 2,
            name: "Coastal Express",
            number: "CEX1500",
            from: "boston",
            to: "miami",
            departure: "09:15 AM",
            arrival: "10:45 PM",
            duration: "13h 30m",
            class: "Sleeper",
            fare: 85,
            seats: 32
        },
        {
            id: 3,
            name: "Mountain Runner",
            number: "MR3000",
            from: "denver",
            to: "seattle",
            departure: "11:30 AM",
            arrival: "09:15 PM",
            duration: "9h 45m",
            class: "Second Class",
            fare: 65,
            seats: 58
        },
        {
            id: 4,
            name: "Metro Express",
            number: "MEX2500",
            from: "new york",
            to: "washington",
            departure: "07:30 AM",
            arrival: "11:45 AM",
            duration: "4h 15m",
            class: "First Class",
            fare: 95,
            seats: 28
        }
    ];
    
    let filteredTrains = allTrains;
    
    if (from) {
        filteredTrains = filteredTrains.filter(train => train.from.includes(from));
    }
    
    if (to) {
        filteredTrains = filteredTrains.filter(train => train.to.includes(to));
    }
    
    if (trainClass && trainClass !== 'all') {
        filteredTrains = filteredTrains.filter(train => 
            train.class.toLowerCase().includes(trainClass.toLowerCase())
        );
    }
    
    displayTrains(filteredTrains);
}

// View train details
function viewTrainDetails(trainId) {
    alert(`Viewing details for train ID: ${trainId}`);
    // In a real application, this would open a modal or navigate to a details page
}

// Book a train
function bookTrain(trainId) {
    // Check if user is logged in
    const user = JSON.parse(localStorage.getItem('user'));
    
    if (!user) {
        alert('Please login to book a train ticket.');
        document.getElementById('login-btn').click();
        return;
    }
    
    // In a real application, this would navigate to a booking page
    alert(`Proceeding to book train with ID: ${trainId}`);
}