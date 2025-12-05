let adminMap;
let markers = [];
let allLocations = [];

// Initialize the map
function initAdminMap() {
    adminMap = L.map('adminMap').setView([20, 0], 2);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19
    }).addTo(adminMap);
}

// Clear all markers from map
function clearMarkers() {
    markers.forEach(marker => {
        adminMap.removeLayer(marker);
    });
    markers = [];
}

// Show location on map
function viewLocation(lat, lon, timestamp) {
    // Clear existing markers
    clearMarkers();

    // Set map view to location
    adminMap.setView([lat, lon], 15);

    // Add marker
    const marker = L.marker([lat, lon]).addTo(adminMap);
    const date = new Date(timestamp);
    marker.bindPopup(`
        <b>Location Details</b><br>
        Latitude: ${lat.toFixed(6)}<br>
        Longitude: ${lon.toFixed(6)}<br>
        Time: ${date.toLocaleString()}
    `).openPopup();

    markers.push(marker);
}

// Delete location
function deleteLocation(id) {
    if (confirm('Are you sure you want to delete this location?')) {
        allLocations = allLocations.filter(loc => loc.id !== id);
        localStorage.setItem('allLocations', JSON.stringify(allLocations));
        loadLocations();
    }
}

// Show all locations on map
function showAllLocations() {
    clearMarkers();

    if (allLocations.length === 0) return;

    // Add markers for all locations
    allLocations.forEach(location => {
        const marker = L.marker([location.latitude, location.longitude]).addTo(adminMap);
        const date = new Date(location.timestamp);
        marker.bindPopup(`
            <b>Location</b><br>
            Lat: ${location.latitude.toFixed(6)}<br>
            Lon: ${location.longitude.toFixed(6)}<br>
            Time: ${date.toLocaleString()}
        `);
        markers.push(marker);
    });

    // Fit map to show all markers
    if (markers.length > 0) {
        const group = L.featureGroup(markers);
        adminMap.fitBounds(group.getBounds().pad(0.1));
    }
}

// Load and display all locations
function loadLocations() {
    allLocations = JSON.parse(localStorage.getItem('allLocations') || '[]');
    const locationsList = document.getElementById('locationsList');
    const locationCount = document.getElementById('locationCount');

    locationCount.textContent = allLocations.length;

    if (allLocations.length === 0) {
        locationsList.innerHTML = '<div class="no-locations">No locations saved yet</div>';
        return;
    }

    // Sort locations by timestamp (newest first)
    allLocations.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    // Build locations list HTML
    let html = '';
    allLocations.forEach((location, index) => {
        const date = new Date(location.timestamp);
        html += `
            <div class="location-item">
                <div class="location-details">
                    <p><strong>Location #${allLocations.length - index}</strong></p>
                    <p><strong>Latitude:</strong> <span>${location.latitude.toFixed(6)}</span></p>
                    <p><strong>Longitude:</strong> <span>${location.longitude.toFixed(6)}</span></p>
                    <p><strong>Time:</strong> <span>${date.toLocaleString()}</span></p>
                </div>
                <div>
                    <button class="view-btn" onclick="viewLocation(${location.latitude}, ${location.longitude}, '${location.timestamp}')">
                        View
                    </button>
                    <button class="delete-btn" onclick="deleteLocation(${location.id})">
                        Delete
                    </button>
                </div>
            </div>
        `;
    });

    locationsList.innerHTML = html;

    // Show all locations on map
    showAllLocations();
}

// Initialize on page load
window.addEventListener('load', () => {
    initAdminMap();
    loadLocations();
});
