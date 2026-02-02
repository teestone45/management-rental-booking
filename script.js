/* ============================================
   VACATION RENTAL WEBSITE - MAIN JAVASCRIPT
   ============================================ */

// ============================================
// 1. HERO SLIDER FUNCTIONALITY
// ============================================

let currentSlideIndex = 0;
const slides = document.querySelectorAll('.hero-slide');
const totalSlides = slides.length;

function showSlide(n) {
    if (n >= totalSlides) {
        currentSlideIndex = 0;
    } else if (n < 0) {
        currentSlideIndex = totalSlides - 1;
    }
    
    slides.forEach(slide => slide.classList.remove('active'));
    document.querySelectorAll('.dot').forEach(dot => dot.classList.remove('active'));
    
    slides[currentSlideIndex].classList.add('active');
    document.querySelectorAll('.dot')[currentSlideIndex].classList.add('active');
}

function currentSlide(n) {
    currentSlideIndex = n;
    showSlide(currentSlideIndex);
}

function nextSlide() {
    showSlide(++currentSlideIndex);
}

// Auto-advance hero slider every 5 seconds
setInterval(nextSlide, 5000);

// Initialize first slide
showSlide(0);

// ============================================
// 2. STICKY BOOKING BAR
// ============================================

const stickyBar = document.querySelector('.sticky-booking-bar');
const bookingWidgetSection = document.querySelector('.booking-widget-section');

window.addEventListener('scroll', () => {
    const bookingRect = bookingWidgetSection.getBoundingClientRect();
    
    if (bookingRect.top < window.innerHeight) {
        stickyBar.classList.remove('active');
    } else {
        stickyBar.classList.add('active');
    }
});

// ============================================
// 3. DATE RANGE PICKER INITIALIZATION
// ============================================

let guestCount = 2;
const NIGHTLY_RATE = 249;
const CLEANING_FEE = 75;

function initDatePicker() {
    const dateInput = document.getElementById('date-range');
    
    if (dateInput) {
        flatpickr(dateInput, {
            mode: 'range',
            minDate: 'today',
            dateFormat: 'M d, Y',
            defaultDate: [new Date(), new Date(new Date().getTime() + 4 * 24 * 60 * 60 * 1000)],
            disable: [
                function(date) {
                    // Disable dates in your blocked array
                    return blockedDates.includes(date.toISOString().split('T')[0]);
                }
            ],
            onChange: function(selectedDates) {
                if (selectedDates.length === 2) {
                    updatePriceQuote(selectedDates[0], selectedDates[1]);
                }
            }
        });
        
        // Set initial dates for quote calculation
        const today = new Date();
        const checkOut = new Date(today.getTime() + 4 * 24 * 60 * 60 * 1000);
        updatePriceQuote(today, checkOut);
    }
}

// Mock blocked dates (replace with API data)
const blockedDates = [
    '2024-02-14',
    '2024-02-15',
    '2024-02-16',
    '2024-03-01',
    '2024-03-02'
];

// ============================================
// 4. PRICE CALCULATION & QUOTE UPDATE
// ============================================

function updatePriceQuote(checkIn, checkOut) {
    const timeDiff = Math.abs(checkOut - checkIn);
    const nights = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
    
    const subtotal = NIGHTLY_RATE * nights;
    const total = subtotal + CLEANING_FEE;
    
    // Update UI with calculated values
    document.getElementById('nights-display').textContent = nights;
    document.getElementById('subtotal').textContent = `$${subtotal.toLocaleString()}`;
    document.getElementById('total-price').textContent = `$${total.toLocaleString()}`;
    
    // Store values in window for booking submission
    window.bookingData = {
        checkIn: checkIn,
        checkOut: checkOut,
        nights: nights,
        subtotal: subtotal,
        cleaning: CLEANING_FEE,
        total: total,
        guests: guestCount
    };
}

// ============================================
// 5. GUEST COUNTER
// ============================================

function updateGuests(change) {
    const MIN_GUESTS = 1;
    const MAX_GUESTS = 6;
    
    guestCount += change;
    
    if (guestCount < MIN_GUESTS) {
        guestCount = MIN_GUESTS;
    } else if (guestCount > MAX_GUESTS) {
        guestCount = MAX_GUESTS;
    }
    
    document.getElementById('guest-count').textContent = guestCount;
    
    // Store guest count in booking data
    if (window.bookingData) {
        window.bookingData.guests = guestCount;
    }
}

// ============================================
// 6. BOOKING FORM HANDLER
// ============================================

document.getElementById('booking-form')?.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const formData = {
        ...window.bookingData,
        timestamp: new Date().toISOString()
    };
    
    // Validate data
    if (!validateBookingData(formData)) {
        alert('Please select valid dates and number of guests');
        return;
    }
    
    // Show loading state
    const submitBtn = this.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Processing...';
    submitBtn.disabled = true;
    
    try {
        // Call mock booking API
        const response = await submitBooking(formData);
        
        if (response.success) {
            // Show confirmation modal
            showConfirmationModal(response);
            
            // Reset form
            this.reset();
        } else {
            alert('Booking failed: ' + (response.message || 'Unknown error'));
        }
    } catch (error) {
        console.error('Booking error:', error);
        alert('Error submitting booking. Please try again.');
    } finally {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
});

function validateBookingData(data) {
    return data.checkIn && 
           data.checkOut && 
           data.checkOut > data.checkIn && 
           data.guests > 0 && 
           data.guests <= 6;
}

async function submitBooking(formData) {
    // Mock API call - replace with real API endpoint
    return new Promise((resolve) => {
        setTimeout(() => {
            const confirmationNumber = 'BK' + Math.random().toString(36).substr(2, 9).toUpperCase();
            resolve({
                success: true,
                confirmationNumber: confirmationNumber,
                message: 'Booking confirmed!'
            });
        }, 1500);
    });
}

function showConfirmationModal(response) {
    const modal = new bootstrap.Modal(document.getElementById('confirmationModal'));
    
    // Populate modal with booking data
    document.getElementById('conf-number').textContent = response.confirmationNumber;
    document.getElementById('conf-checkin').textContent = 
        window.bookingData.checkIn.toLocaleDateString('en-US', { 
            weekday: 'short', 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
        });
    document.getElementById('conf-checkout').textContent = 
        window.bookingData.checkOut.toLocaleDateString('en-US', { 
            weekday: 'short', 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
        });
    document.getElementById('conf-total').textContent = 
        '$' + window.bookingData.total.toLocaleString();
    
    modal.show();
}

// ============================================
// 7. AMENITIES ACCORDION
// ============================================

document.querySelectorAll('.amenity-card').forEach(card => {
    const title = card.querySelector('.amenity-title');
    
    if (title) {
        title.addEventListener('click', () => {
            // Close other open cards
            document.querySelectorAll('.amenity-card').forEach(otherCard => {
                if (otherCard !== card && otherCard.classList.contains('open')) {
                    otherCard.classList.remove('open');
                }
            });
            
            // Toggle current card
            card.classList.toggle('open');
        });
    }
});

// ============================================
// 8. GALLERY LIGHTBOX
// ============================================

document.querySelectorAll('.gallery-img').forEach(img => {
    img.addEventListener('click', () => {
        openLightbox(img.src, img.alt);
    });
});

function openLightbox(imgSrc, imgAlt) {
    // Create lightbox overlay
    const lightbox = document.createElement('div');
    lightbox.className = 'lightbox-overlay';
    lightbox.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.9);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 9999;
        cursor: pointer;
    `;
    
    const imgContainer = document.createElement('div');
    imgContainer.style.cssText = `
        position: relative;
        max-width: 90vw;
        max-height: 90vh;
    `;
    
    const img = document.createElement('img');
    img.src = imgSrc;
    img.alt = imgAlt;
    img.style.cssText = `
        max-width: 100%;
        max-height: 100%;
        object-fit: contain;
    `;
    
    const closeBtn = document.createElement('button');
    closeBtn.innerHTML = '<i class="fas fa-times"></i>';
    closeBtn.style.cssText = `
        position: absolute;
        top: 20px;
        right: 20px;
        background: rgba(255, 255, 255, 0.2);
        border: none;
        color: white;
        font-size: 2rem;
        cursor: pointer;
        width: 50px;
        height: 50px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.3s ease;
    `;
    
    closeBtn.addEventListener('mouseover', () => {
        closeBtn.style.background = 'rgba(255, 255, 255, 0.4)';
    });
    
    closeBtn.addEventListener('mouseout', () => {
        closeBtn.style.background = 'rgba(255, 255, 255, 0.2)';
    });
    
    closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        lightbox.remove();
    });
    
    lightbox.addEventListener('click', () => {
        lightbox.remove();
    });
    
    imgContainer.appendChild(img);
    imgContainer.appendChild(closeBtn);
    lightbox.appendChild(imgContainer);
    document.body.appendChild(lightbox);
    
    // Close on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && document.querySelector('.lightbox-overlay')) {
            document.querySelector('.lightbox-overlay').remove();
        }
    });
}

// ============================================
// 9. CONTACT FORM HANDLER
// ============================================

document.getElementById('contact-form')?.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const formData = new FormData(this);
    const data = {
        name: formData.get('name') || this.querySelector('input[type="text"]').value,
        email: formData.get('email') || this.querySelector('input[type="email"]').value,
        message: formData.get('message') || this.querySelector('textarea').value
    };
    
    // Validate
    if (!data.name || !data.email || !data.message) {
        alert('Please fill in all fields');
        return;
    }
    
    // Show loading state
    const submitBtn = this.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Sending...';
    submitBtn.disabled = true;
    
    try {
        // Mock email send
        await new Promise(resolve => setTimeout(resolve, 1000));
        alert('Message sent successfully! The owner will respond within 1 hour.');
        this.reset();
    } catch (error) {
        alert('Error sending message. Please try again.');
    } finally {
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
});

// ============================================
// 10. AVAILABILITY CHECKER
// ============================================

async function checkAvailability(checkInDate, checkOutDate) {
    // Mock API call to check availability
    return new Promise((resolve) => {
        setTimeout(() => {
            const isAvailable = !blockedDates.some(date => {
                return date >= checkInDate.toISOString().split('T')[0] && 
                       date <= checkOutDate.toISOString().split('T')[0];
            });
            
            resolve({
                available: isAvailable,
                alternativeDates: isAvailable ? null : generateAlternativeDates(checkInDate, checkOutDate)
            });
        }, 500);
    });
}

function generateAlternativeDates(originalCheckIn, originalCheckOut) {
    // Simple logic to suggest dates a few days later
    const nights = Math.ceil((originalCheckOut - originalCheckIn) / (1000 * 60 * 60 * 24));
    const newCheckIn = new Date(originalCheckOut.getTime() + 1 * 24 * 60 * 60 * 1000);
    const newCheckOut = new Date(newCheckIn.getTime() + nights * 24 * 60 * 60 * 1000);
    
    return {
        checkIn: newCheckIn,
        checkOut: newCheckOut
    };
}

// ============================================
// 11. LAZY LOADING IMAGES (Optional Enhancement)
// ============================================

function initLazyLoading() {
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.add('loaded');
                    observer.unobserve(img);
                }
            });
        });
        
        document.querySelectorAll('img[data-src]').forEach(img => imageObserver.observe(img));
    }
}

// ============================================
// 12. SMOOTH SCROLL BEHAVIOR
// ============================================

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        const href = this.getAttribute('href');
        if (href !== '#' && document.querySelector(href)) {
            e.preventDefault();
            document.querySelector(href).scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// ============================================
// 13. INITIALIZATION ON PAGE LOAD
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    console.log('Vacation Rental Website Initialized');
    
    // Initialize all components
    initDatePicker();
    initLazyLoading();
    
    // Set initial guest count display
    document.getElementById('guest-count').textContent = guestCount;
});

// ============================================
// 14. UTILITY FUNCTIONS
// ============================================

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

function formatDate(date) {
    return new Intl.DateTimeFormat('en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    }).format(date);
}

// ============================================
// 15. ANALYTICS TRACKING (Optional)
// ============================================

// Simple event tracking function
function trackEvent(eventName, eventData = {}) {
    // Replace with Google Analytics or your tracking service
    console.log('Event tracked:', eventName, eventData);
    
    // Example: Google Analytics
    // if (typeof gtag !== 'undefined') {
    //     gtag('event', eventName, eventData);
    // }
}

// Track booking submissions
window.addEventListener('beforeunload', () => {
    if (window.bookingData) {
        trackEvent('booking_submitted', window.bookingData);
    }
});

// ============================================
// 16. ERROR HANDLING & LOGGING
// ============================================

window.addEventListener('error', (event) => {
    console.error('Global error:', event.error);
    // Send to error tracking service (e.g., Sentry)
});

// ============================================
// 17. PERFORMANCE OPTIMIZATION
// ============================================

// Debounce function for scroll events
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

// Optimize scroll event listeners
window.addEventListener('scroll', debounce(() => {
    // Scroll-based logic here
}, 100));

console.log('%cVacation Rental Website Ready', 'color: #2A5C82; font-size: 16px; font-weight: bold;');
