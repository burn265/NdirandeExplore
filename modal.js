// Modal and form management
let modalStack = [];
const bodyScrollLock = () => document.body.style.overflow = 'hidden';
const bodyScrollUnlock = () => document.body.style.overflow = '';

// Generic modal close function
function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
        modalStack = modalStack.filter(id => id !== modalId);
        if (modalStack.length === 0) {
            bodyScrollUnlock();
        }
    }
}

// Generic modal open function
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'flex';
        modalStack.push(modalId);
        bodyScrollLock();

        // Add close button if not present
        if (!modal.querySelector('.modal-close')) {
            const closeBtn = document.createElement('button');
            closeBtn.className = 'modal-close';
            closeBtn.innerHTML = '×';
            closeBtn.onclick = () => closeModal(modalId);
            modal.querySelector('.modal-content').prepend(closeBtn);
        }
    }
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        if (event.target === modal) {
            const modalId = modal.id;
            closeModal(modalId);
        }
    });
}

// Escape key to close modal
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape' && modalStack.length > 0) {
        const lastModal = modalStack[modalStack.length - 1];
        closeModal(lastModal);
    }
});

// Load and display schools data
async function loadSchools() {
    try {
        const response = await fetch('data/schools.json');
        const data = await response.json();
        displaySchools(data);
    } catch (error) {
        console.error('Error loading schools:', error);
    }
}

// Load and display healthcare facilities data
async function loadHealthcare() {
    try {
        const response = await fetch('data/health.json');
        const data = await response.json();
        displayHealthcare(data);
    } catch (error) {
        console.error('Error loading healthcare data:', error);
    }
}

// Display schools data
function displaySchools(data) {
    const schoolsContainer = document.getElementById('schools-list');
    if (!schoolsContainer) return;

    let html = '';
    
    // Primary and Secondary Schools
    html += '<h3>Schools</h3>';
    data.schools.forEach(school => {
        html += `
            <div class="school-card">
                <h4>${school.name}</h4>
                <p><strong>Type:</strong> ${school.type}</p>
                <p><strong>Address:</strong> ${school.address}</p>
                <p><strong>Contact:</strong> ${school.contact}</p>
                <p><strong>Level:</strong> ${school.level}</p>
                <div class="facilities">
                    <strong>Facilities:</strong>
                    <ul>
                        ${school.facilities.map(f => `<li>${f}</li>`).join('')}
                    </ul>
                </div>
            </div>
        `;
    });

    // Vocational Centers
    if (data.vocational_centers && data.vocational_centers.length > 0) {
        html += '<h3>Vocational Training Centers</h3>';
        data.vocational_centers.forEach(center => {
            html += `
                <div class="school-card">
                    <h4>${center.name}</h4>
                    <p><strong>Type:</strong> ${center.type}</p>
                    <p><strong>Address:</strong> ${center.address}</p>
                    <p><strong>Contact:</strong> ${center.contact}</p>
                    <p><strong>Duration:</strong> ${center.duration}</p>
                    <div class="courses">
                        <strong>Courses:</strong>
                        <ul>
                            ${center.courses.map(c => `<li>${c}</li>`).join('')}
                        </ul>
                    </div>
                </div>
            `;
        });
    }

    schoolsContainer.innerHTML = html;
}

// Display healthcare facilities data
function displayHealthcare(data) {
    const healthcareContainer = document.getElementById('healthcare-list');
    if (!healthcareContainer) return;

    let html = '';

    // Hospitals
    html += '<h3>Hospitals</h3>';
    data.hospitals.forEach(hospital => {
        html += `
            <div class="healthcare-card">
                <h4>${hospital.name}</h4>
                <p><strong>Type:</strong> ${hospital.type}</p>
                <p><strong>Address:</strong> ${hospital.address}</p>
                <p><strong>Contact:</strong> ${hospital.contact}</p>
                <p><strong>Hours:</strong> ${hospital.hours}</p>
                <div class="services">
                    <strong>Services:</strong>
                    <ul>
                        ${hospital.services.map(s => `<li>${s}</li>`).join('')}
                    </ul>
                </div>
                <p><strong>Payment Methods:</strong> ${hospital.payment_methods.join(', ')}</p>
            </div>
        `;
    });

    // Clinics
    html += '<h3>Clinics</h3>';
    data.clinics.forEach(clinic => {
        html += `
            <div class="healthcare-card">
                <h4>${clinic.name}</h4>
                <p><strong>Type:</strong> ${clinic.type}</p>
                <p><strong>Address:</strong> ${clinic.address}</p>
                <p><strong>Contact:</strong> ${clinic.contact}</p>
                <p><strong>Hours:</strong> ${clinic.hours}</p>
                <div class="services">
                    <strong>Services:</strong>
                    <ul>
                        ${clinic.services.map(s => `<li>${s}</li>`).join('')}
                    </ul>
                </div>
                <p><strong>Payment Methods:</strong> ${clinic.payment_methods.join(', ')}</p>
            </div>
        `;
    });

    // Pharmacies
    html += '<h3>Pharmacies</h3>';
    data.pharmacies.forEach(pharmacy => {
        html += `
            <div class="healthcare-card">
                <h4>${pharmacy.name}</h4>
                <p><strong>Address:</strong> ${pharmacy.address}</p>
                <p><strong>Contact:</strong> ${pharmacy.contact}</p>
                <p><strong>Hours:</strong> ${pharmacy.hours}</p>
                <div class="services">
                    <strong>Services:</strong>
                    <ul>
                        ${pharmacy.services.map(s => `<li>${s}</li>`).join('')}
                    </ul>
                </div>
                <p><strong>Payment Methods:</strong> ${pharmacy.payment_methods.join(', ')}</p>
            </div>
        `;
    });

    healthcareContainer.innerHTML = html;
}

// Initialize healthcare and schools data when page loads
document.addEventListener('DOMContentLoaded', () => {
    loadSchools();
    loadHealthcare();
});