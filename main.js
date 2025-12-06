// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const target = this.getAttribute('href');
        const targetElement = document.querySelector(target);

        if (targetElement) {
            e.preventDefault();
            targetElement.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Add scroll animation for cards
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '0';
            entry.target.style.transform = 'translateY(20px)';

            setTimeout(() => {
                entry.target.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }, 100);

            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

// Observe all cards
document.querySelectorAll('.card').forEach(card => {
    observer.observe(card);
});

// Add active state to navigation on scroll
window.addEventListener('scroll', () => {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav__links a[href^="#"]');

    let current = '';

    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;

        if (scrollY >= sectionTop - 100) {
            current = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.style.color = '';
        link.style.background = '';

        if (link.getAttribute('href') === `#${current}`) {
            link.style.color = '#6366f1';
            link.style.background = 'rgba(99,102,241,0.1)';
        }
    });
});

// Add particle effect on hero section (optional enhancement)
const createParticles = () => {
    const hero = document.querySelector('.hero');
    if (!hero) return;

    for (let i = 0; i < 20; i++) {
        const particle = document.createElement('div');
        particle.style.position = 'absolute';
        particle.style.width = Math.random() * 4 + 2 + 'px';
        particle.style.height = particle.style.width;
        particle.style.background = 'rgba(99,102,241,0.2)';
        particle.style.borderRadius = '50%';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = Math.random() * 100 + '%';
        particle.style.pointerEvents = 'none';
        particle.style.animation = `float ${Math.random() * 10 + 10}s infinite ease-in-out`;

        hero.style.position = 'relative';
        hero.style.overflow = 'hidden';
        hero.appendChild(particle);
    }
};

// Add CSS for particle animation
const style = document.createElement('style');
style.textContent = `
  @keyframes float {
    0%, 100% {
      transform: translateY(0) translateX(0);
      opacity: 0;
    }
    50% {
      transform: translateY(-100px) translateX(50px);
      opacity: 0.3;
    }
  }
`;
document.head.appendChild(style);

// Initialize particles
createParticles();

// Add click effect to buttons
document.querySelectorAll('.btn').forEach(button => {
    button.addEventListener('click', function (e) {
        const ripple = document.createElement('span');
        const rect = this.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;

        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = x + 'px';
        ripple.style.top = y + 'px';
        ripple.style.position = 'absolute';
        ripple.style.borderRadius = '50%';
        ripple.style.background = 'rgba(255,255,255,0.5)';
        ripple.style.transform = 'scale(0)';
        ripple.style.animation = 'ripple 0.6s ease-out';
        ripple.style.pointerEvents = 'none';

        this.style.position = 'relative';
        this.style.overflow = 'hidden';
        this.appendChild(ripple);

        setTimeout(() => ripple.remove(), 600);
    });
});

// Add ripple animation CSS
const rippleStyle = document.createElement('style');
rippleStyle.textContent = `
  @keyframes ripple {
    to {
      transform: scale(4);
      opacity: 0;
    }
  }
`;
document.head.appendChild(rippleStyle);

console.log('✨ RemoteWork site loaded successfully!');

// ===== Swedish User Login System =====

// Database simulation using localStorage
const DB_KEY = 'remoteWorkUsers';

// Get all users from database
function getAllUsers() {
    const data = localStorage.getItem(DB_KEY);
    return data ? JSON.parse(data) : [];
}

// Save user to database
function saveUser(userData) {
    const users = getAllUsers();
    const newUser = {
        id: Date.now(),
        ...userData,
        registeredAt: new Date().toISOString(),
        status: 'pending', // pending, contacted, active
        country: 'Sweden'
    };
    users.push(newUser);
    localStorage.setItem(DB_KEY, JSON.stringify(users));
    return newUser;
}

// Save current logged-in user
function setCurrentUser(user) {
    sessionStorage.setItem('currentUser', JSON.stringify(user));
}

// Get current logged-in user
function getCurrentUser() {
    const data = sessionStorage.getItem('currentUser');
    return data ? JSON.parse(data) : null;
}

// Logout user
function logout() {
    sessionStorage.removeItem('currentUser');
    updateUIForLoggedOut();
}

// Modal Elements
const loginModal = document.getElementById('loginModal');
const loginBtn = document.getElementById('loginBtn');
const ctaLoginBtn = document.getElementById('ctaLoginBtn');
const closeModal = document.getElementById('closeModal');
const loginForm = document.getElementById('loginForm');
const successMessage = document.getElementById('successMessage');
const closeSuccess = document.getElementById('closeSuccess');
const userInfo = document.getElementById('userInfo');
const logoutBtn = document.getElementById('logoutBtn');

// Open modal function
function openLoginModal() {
    loginModal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

// Open modal from nav button
loginBtn?.addEventListener('click', openLoginModal);

// Open modal from CTA button
ctaLoginBtn?.addEventListener('click', openLoginModal);

// Close modal
closeModal?.addEventListener('click', () => {
    loginModal.style.display = 'none';
    document.body.style.overflow = 'auto';
});

// Close modal when clicking outside
loginModal?.addEventListener('click', (e) => {
    if (e.target === loginModal) {
        loginModal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
});

// Close success message
closeSuccess?.addEventListener('click', () => {
    loginModal.style.display = 'none';
    document.body.style.overflow = 'auto';
    successMessage.style.display = 'none';
    loginForm.style.display = 'block';
    loginForm.reset();
    updateUIForLoggedIn(getCurrentUser());
});

// Validation functions
function validateFullName(name) {
    // Must have at least 2 words, each at least 2 characters
    // No numbers allowed
    const namePattern = /^[a-zA-ZåäöÅÄÖ]{2,}(\s+[a-zA-ZåäöÅÄÖ]{2,})+$/;
    if (!namePattern.test(name.trim())) {
        return 'Vänligen ange ditt fullständiga namn (förnamn och efternamn)';
    }
    // Check for obvious fake patterns
    if (/^(.)\1+$/.test(name.replace(/\s/g, ''))) {
        return 'Vänligen ange ditt riktiga namn';
    }
    if (name.trim().length < 5) {
        return 'Namnet verkar för kort. Ange ditt fullständiga namn';
    }
    return null;
}

function validateEmail(email) {
    // Standard email validation
    const emailPattern = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailPattern.test(email)) {
        return 'Vänligen ange en giltig e-postadress';
    }
    // Check for obvious fake emails
    const fakeDomains = ['test.com', 'example.com', 'fake.com', '123.com'];
    const domain = email.split('@')[1];
    if (fakeDomains.includes(domain)) {
        return 'Vänligen använd din riktiga e-postadress';
    }
    // Check for repeating patterns
    if (/^(.)\1+@/.test(email)) {
        return 'Vänligen ange en riktig e-postadress';
    }
    return null;
}

function validatePhone(phone) {
    // Swedish phone number validation
    const cleanPhone = phone.replace(/[\s-]/g, '');

    // Must start with +46 or 0
    if (!cleanPhone.startsWith('+46') && !cleanPhone.startsWith('0')) {
        return 'Telefonnumret måste börja med +46 eller 0';
    }

    // Check format - Swedish mobile numbers
    // +46 followed by 9 digits (e.g., +46701234567) or 0 followed by 9 digits (e.g., 0701234567)
    let phonePattern;
    if (cleanPhone.startsWith('+46')) {
        phonePattern = /^\+46[1-9]\d{8}$/; // +46 + 9 digits
    } else {
        phonePattern = /^0[1-9]\d{8}$/; // 0 + 9 digits
    }

    if (!phonePattern.test(cleanPhone)) {
        return 'Vänligen ange ett giltigt svenskt telefonnummer (10 siffror)';
    }

    // Get just the digits after country code/leading 0
    const digitsOnly = cleanPhone.replace(/^\+46|^0/, '');

    // Only check for ALL same digits (like 111111111 or 000000000)
    if (/^(\d)\1{8}$/.test(digitsOnly)) {
        return 'Vänligen ange ditt riktiga telefonnummer';
    }

    return null;
}

function validateCity(city) {
    if (!city || city.trim().length < 2) {
        return 'Vänligen ange din stad';
    }
    // Only letters and Swedish characters
    const cityPattern = /^[a-zA-ZåäöÅÄÖ\s-]+$/;
    if (!cityPattern.test(city)) {
        return 'Staden får endast innehålla bokstäver';
    }
    // Check for obvious fake patterns
    if (/^(.)\1+$/.test(city.replace(/\s/g, ''))) {
        return 'Vänligen ange din riktiga stad';
    }
    return null;
}

function showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    errorDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #ef4444;
        color: white;
        padding: 16px 24px;
        border-radius: 8px;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        z-index: 10000;
        animation: slideInRight 0.3s ease;
    `;
    document.body.appendChild(errorDiv);
    setTimeout(() => {
        errorDiv.style.animation = 'fadeOut 0.3s ease';
        setTimeout(() => errorDiv.remove(), 300);
    }, 4000);
}

// Rate limiting for registration
const RATE_LIMIT_KEY = 'registrationAttempts';
const RATE_LIMIT_TIME = 'lastRegistrationTime';
const MAX_REGISTRATIONS_PER_HOUR = 3;

function checkRateLimit() {
    const attempts = JSON.parse(localStorage.getItem(RATE_LIMIT_KEY) || '[]');
    const now = Date.now();
    const oneHourAgo = now - (60 * 60 * 1000);

    // Filter attempts from last hour
    const recentAttempts = attempts.filter(time => time > oneHourAgo);

    if (recentAttempts.length >= MAX_REGISTRATIONS_PER_HOUR) {
        const oldestAttempt = Math.min(...recentAttempts);
        const minutesRemaining = Math.ceil((oldestAttempt + 60 * 60 * 1000 - now) / 60000);
        return minutesRemaining;
    }

    return false;
}

function recordRegistrationAttempt() {
    const attempts = JSON.parse(localStorage.getItem(RATE_LIMIT_KEY) || '[]');
    const now = Date.now();
    const oneHourAgo = now - (60 * 60 * 1000);

    // Keep only recent attempts
    const recentAttempts = attempts.filter(time => time > oneHourAgo);
    recentAttempts.push(now);

    localStorage.setItem(RATE_LIMIT_KEY, JSON.stringify(recentAttempts));
}

// Handle form submission
loginForm?.addEventListener('submit', (e) => {
    e.preventDefault();

    // Check rate limiting
    const waitTime = checkRateLimit();
    if (waitTime !== false) {
        showError(`⏰ För många registreringsförsök. Vänta ${waitTime} minuter innan du försöker igen.`);
        return;
    }

    // Get form data
    const formData = new FormData(loginForm);
    const userData = {
        fullName: formData.get('fullName').trim(),
        email: formData.get('email').trim(),
        phone: formData.get('phone').trim(),
        city: formData.get('city').trim() || '',
        workType: formData.get('workType'),
        acceptedTerms: formData.get('terms') === 'on'
    };

    // Validate full name
    const nameError = validateFullName(userData.fullName);
    if (nameError) {
        showError(nameError);
        return;
    }

    // Validate email
    const emailError = validateEmail(userData.email);
    if (emailError) {
        showError(emailError);
        return;
    }

    // Validate phone
    const phoneError = validatePhone(userData.phone);
    if (phoneError) {
        showError(phoneError);
        return;
    }

    // Validate city
    const cityError = validateCity(userData.city);
    if (cityError) {
        showError(cityError);
        return;
    }

    // Validate work type selection
    if (!userData.workType) {
        showError('Vänligen välj arbetstyp');
        return;
    }

    // Check if email already exists
    const existingUsers = getAllUsers();
    if (existingUsers.some(user => user.email.toLowerCase() === userData.email.toLowerCase())) {
        showError('Denna e-postadress är redan registrerad');
        return;
    }

    // Check if phone already exists
    const cleanPhone = userData.phone.replace(/[\s-]/g, '');
    if (existingUsers.some(user => user.phone.replace(/[\s-]/g, '') === cleanPhone)) {
        showError('Detta telefonnummer är redan registrerat');
        return;
    }

    // Record this registration attempt
    recordRegistrationAttempt();

    // Save user to database
    const savedUser = saveUser(userData);
    setCurrentUser(savedUser);

    // Show success message
    loginForm.style.display = 'none';
    successMessage.style.display = 'block';
    document.getElementById('welcomeName').textContent = userData.fullName;
    document.getElementById('welcomeEmail').textContent = userData.email;

    console.log('✅ User registered:', savedUser);
    console.log('📊 Total users in database:', getAllUsers().length);
});

// Logout functionality
logoutBtn?.addEventListener('click', () => {
    if (confirm('Är du säker på att du vill logga ut?')) {
        logout();
    }
});

// Update UI for logged-in user
function updateUIForLoggedIn(user) {
    if (!user) return;

    userInfo.style.display = 'block';
    document.getElementById('displayName').textContent = user.fullName;
    loginBtn.style.display = 'none';
}

// Update UI for logged-out user
function updateUIForLoggedOut() {
    userInfo.style.display = 'none';
    loginBtn.style.display = 'inline-block';
}

// Check if user is already logged in on page load
const currentUser = getCurrentUser();
if (currentUser) {
    updateUIForLoggedIn(currentUser);
}

console.log('🇸🇪 Swedish login system initialized');
console.log('🔐 Admin panel: Open admin.html to view user database');
