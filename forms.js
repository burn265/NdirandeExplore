// Initialize forms when document is ready
document.addEventListener('DOMContentLoaded', () => {
    initializeForms();
    setupDateInputs();
    setupServiceBooking();
    setupHouseViewing();
});

function initializeForms() {
    // Initialize all forms
    const forms = {
        mentalHealthForm: {
            id: 'mentalHealthModal',
            successMessage: 'Appointment request submitted successfully! We will contact you shortly to confirm.'
        },
        successAdviceForm: {
            id: 'successAdviceModal',
            successMessage: 'Your request has been received! A mentor will contact you soon.'
        },
        policeReportForm: {
            id: 'policeReportModal',
            successMessage: (refNo) => `Report submitted successfully. Reference number: ${refNo}`
        },
        lostFoundForm: {
            id: 'lostFoundModal',
            successMessage: 'Your report has been submitted and will be published shortly.'
        },
        serviceBookingForm: {
            id: 'serviceBookingModal',
            successMessage: 'Service booking confirmed! The service provider will contact you shortly.'
        },
        houseViewingForm: {
            id: 'houseViewingModal',
            successMessage: 'Viewing appointment scheduled! We will confirm the details with you.'
        }
    };

    // Setup each form
    Object.entries(forms).forEach(([formId, config]) => {
        const form = document.getElementById(formId);
        if (form) {
            form.addEventListener('submit', (e) => handleFormSubmit(e, config));
        }
    });

    // Initialize close buttons
    document.querySelectorAll('.modal-close').forEach(button => {
        button.addEventListener('click', () => {
            const modal = button.closest('.modal');
            closeForm(modal.id);
        });
    });

    // Setup modal click-outside-to-close
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeForm(modal.id);
            }
        });
    });

    // Setup escape key to close modal
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const visibleModal = document.querySelector('.modal[style*="display: block"]');
            if (visibleModal) {
                closeForm(visibleModal.id);
            }
        }
    });
}

function setupDateInputs() {
    // Set min date for appointment booking to today
    const dateInputs = document.querySelectorAll('input[type="date"]');
    const today = new Date().toISOString().split('T')[0];
    
    dateInputs.forEach(input => {
        if (input.id === 'mh-date') {
            // For appointments, minimum is today
            input.min = today;
        } else {
            // For incident reporting, allow past dates up to 1 year ago
            const lastYear = new Date();
            lastYear.setFullYear(lastYear.getFullYear() - 1);
            input.min = lastYear.toISOString().split('T')[0];
        }
    });
}

function handleFormSubmit(event, config) {
    event.preventDefault();
    const form = event.target;
    
    // Generate reference number for police reports
    let message = config.successMessage;
    if (typeof message === 'function') {
        const refNo = 'REF-' + Date.now().toString(36).toUpperCase();
        message = message(refNo);
    }

    showSuccessMessage(config.id, message);
}

function showSuccessMessage(modalId, message) {
    const modal = document.getElementById(modalId);
    const form = modal.querySelector('form');
    
    // Create success message
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <span>${message}</span>
    `;
    
    // Hide form and show success message
    form.style.display = 'none';
    form.parentNode.insertBefore(successDiv, form);

    // Close modal and reset after delay
    setTimeout(() => {
        closeForm(modalId);
        // Reset form after modal is closed
        setTimeout(() => {
            form.reset();
            form.style.display = 'block';
            successDiv.remove();
        }, 300);
    }, 2000);
}

function openForm(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        // Reset form if exists
        const form = modal.querySelector('form');
        if (form) {
            form.reset();
            // Remove any existing success messages
            const successMsg = modal.querySelector('.success-message');
            if (successMsg) {
                successMsg.remove();
            }
            form.style.display = 'block';
        }
        
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden'; // Prevent background scrolling
    }
}

function closeForm(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = ''; // Restore background scrolling
    }
}

// Button click handlers
window.openMentalHealthBooking = () => openForm('mentalHealthModal');
window.showSuccessAdvice = () => openForm('successAdviceModal');
window.openPoliceReport = () => openForm('policeReportModal');
window.openLostFoundForm = () => openForm('lostFoundModal');
window.openServiceBooking = () => openForm('serviceBookingModal');
window.openHouseViewing = () => openForm('houseViewingModal');

function setupServiceBooking() {
    const form = document.getElementById('serviceBookingForm');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            showSuccessMessage('serviceBookingModal', 'Service booking confirmed! The service provider will contact you shortly.');
        });
    }
}

function setupHouseViewing() {
    const form = document.getElementById('houseViewingForm');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            showSuccessMessage('houseViewingModal', 'Viewing appointment scheduled! We will confirm the details with you.');
        });
    }
}