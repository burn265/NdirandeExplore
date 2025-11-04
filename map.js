// Map initialization
let map;
let currentMarker;
const ndirandeCenter = [-15.7847, 35.0279]; // Ndirande coordinates

function initMap() {
    map = L.map('map').setView(ndirandeCenter, 15);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    // Add markers for key locations
    addMarkers();
}

function addMarkers() {
    const locations = {
        markets: [
            {
                coords: [-15.7847, 35.0279],
                title: 'Ndirande Main Market',
                description: 'The largest market in Ndirande. Fresh produce, clothing, and household items.'
            },
            {
                coords: [-15.7867, 35.0259],
                title: 'Makata Market',
                description: 'Local produce, fresh fish, and household supplies.'
            },
            {
                coords: [-15.7827, 35.0299],
                title: 'Malabada Market',
                description: 'Community market with fresh vegetables and second-hand items.'
            }
        ],
        healthcare: [
            {
                coords: [-15.7837, 35.0269],
                title: 'Ndirande Health Centre',
                description: '24/7 Emergency services, outpatient care, and pharmacy.'
            }
        ],
        schools: [
            {
                coords: [-15.7857, 35.0289],
                title: 'Ndirande Primary School',
                description: 'Primary education, 800+ students.'
            },
            {
                coords: [-15.7877, 35.0249],
                title: 'Ndirande Hill Secondary',
                description: 'Secondary education with science labs and computer facilities.'
            }
        ]
    };

    // Add all markers
    Object.values(locations).flat().forEach(location => {
        addMarker(
            location.coords[0],
            location.coords[1],
            location.title,
            location.description
        );
    });
}

function addMarker(lat, lng, title, description) {
    const marker = L.marker([lat, lng]).addTo(map);
    marker.bindPopup(`<b>${title}</b><br>${description}`);
}

function showMap(title = 'Ndirande Map') {
    const mapModal = document.getElementById('mapModal');
    const mapTitle = document.getElementById('mapTitle');
    mapModal.style.display = 'block';
    mapTitle.textContent = title;
    
    // Initialize map if not already done
    if (!map) {
        setTimeout(() => {
            initMap();
        }, 100);
    } else {
        // Refresh map view
        map.invalidateSize();
        map.setView(ndirandeCenter, 15);
        if (currentMarker) {
            map.removeLayer(currentMarker);
        }
    }
}

function showMapLocation(lat, lng, title) {
    const mapModal = document.getElementById('mapModal');
    const mapTitle = document.getElementById('mapTitle');
    mapModal.style.display = 'block';
    mapTitle.textContent = title;

    // Initialize or refresh map
    if (!map) {
        setTimeout(() => {
            initMap();
            addLocationMarker(lat, lng, title);
        }, 100);
    } else {
        map.invalidateSize();
        addLocationMarker(lat, lng, title);
    }
}

function addLocationMarker(lat, lng, title) {
    // Remove previous marker if exists
    if (currentMarker) {
        map.removeLayer(currentMarker);
    }

    // Add new marker
    currentMarker = L.marker([lat, lng]).addTo(map);
    currentMarker.bindPopup(`<b>${title}</b>`).openPopup();
    
    // Center map on marker
    map.setView([lat, lng], 16);
}

function closeMap() {
    const mapModal = document.getElementById('mapModal');
    mapModal.style.display = 'none';
}

// Event listeners
document.addEventListener('DOMContentLoaded', () => {
    // Close map on escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && document.getElementById('mapModal').style.display === 'block') {
            closeMap();
        }
    });

    // Close map on outside click
    const mapModal = document.getElementById('mapModal');
    if (mapModal) {
        mapModal.addEventListener('click', (e) => {
            if (e.target === mapModal) {
                closeMap();
            }
        });
    }
});