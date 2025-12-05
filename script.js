let map;
let marker;
let locationData = {
    latitude: null,
    longitude: null,
    timestamp: null
};

// Initialize the map
function initMap(lat = 0, lon = 0, zoom = 2) {
    if (!map) {
        map = L.map('map').setView([lat, lon], zoom);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            maxZoom: 19
        }).addTo(map);
    } else {
        map.setView([lat, lon], zoom);
    }
}

// Add or update marker on map
function updateMarker(lat, lon) {
    if (marker) {
        map.removeLayer(marker);
    }

    marker = L.marker([lat, lon]).addTo(map);
    marker.bindPopup(`<b>Your Location</b><br>Lat: ${lat.toFixed(6)}<br>Lon: ${lon.toFixed(6)}`).openPopup();
}

// Update UI with location data
function updateLocationDisplay(lat, lon) {
    document.getElementById('latitude').textContent = lat.toFixed(6);
    document.getElementById('longitude').textContent = lon.toFixed(6);
    document.getElementById('status').textContent = 'Location found!';
    document.getElementById('status').style.color = '#28a745';
}

// Save location to localStorage
function saveLocation(lat, lon) {
    locationData.latitude = lat;
    locationData.longitude = lon;
    locationData.timestamp = new Date().toISOString();

    // Save current location
    localStorage.setItem('userLocation', JSON.stringify(locationData));

    // Also save to locations array for admin page
    let locations = JSON.parse(localStorage.getItem('allLocations') || '[]');
    locations.push({
        latitude: lat,
        longitude: lon,
        timestamp: locationData.timestamp,
        id: Date.now()
    });
    localStorage.setItem('allLocations', JSON.stringify(locations));
    console.log('Location saved:', locationData);
}

// Load location from localStorage
function loadSavedLocation() {
    const saved = localStorage.getItem('userLocation');
    if (saved) {
        const data = JSON.parse(saved);
        locationData = data;
        updateLocationDisplay(data.latitude, data.longitude);
        initMap(data.latitude, data.longitude, 15);
        updateMarker(data.latitude, data.longitude);
        document.getElementById('status').textContent = 'Loaded saved location';
        return true;
    }
    return false;
}

// Get user's current location
function getLocation() {
    if (!navigator.geolocation) {
        document.getElementById('status').textContent = 'Geolocation not supported';
        document.getElementById('status').style.color = '#dc3545';
        return;
    }

    document.getElementById('status').textContent = 'Requesting location...';
    document.getElementById('status').style.color = '#ffc107';

    navigator.geolocation.getCurrentPosition(
        (position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;

            // Update display
            updateLocationDisplay(lat, lon);

            // Save to localStorage
            saveLocation(lat, lon);

            // Update map
            initMap(lat, lon, 15);
            updateMarker(lat, lon);

            console.log('Accuracy:', position.coords.accuracy, 'meters');
        },
        (error) => {
            let errorMessage = 'Error getting location';
            switch(error.code) {
                case error.PERMISSION_DENIED:
                    errorMessage = 'Location permission denied';
                    break;
                case error.POSITION_UNAVAILABLE:
                    errorMessage = 'Location unavailable';
                    break;
                case error.TIMEOUT:
                    errorMessage = 'Location request timeout';
                    break;
            }
            document.getElementById('status').textContent = errorMessage;
            document.getElementById('status').style.color = '#dc3545';
            console.error('Geolocation error:', error);
        },
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        }
    );
}

// Initialize on page load
window.addEventListener('load', () => {
    // Hide splash screen after 15 seconds
    const splashScreen = document.getElementById('splashScreen');
    setTimeout(() => {
        splashScreen.classList.add('hidden');
        alert('i find you fucking lication have a good time ');
    }, 15000);

    // Initialize map with default view
    initMap();

    // Automatically request location when page loads
    getLocation();

    // Add button event listener for manual refresh
    document.getElementById('getLocationBtn').addEventListener('click', getLocation);
});




