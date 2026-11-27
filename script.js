// ==========================================
// 0. GOOGLE SHEETS BACKEND CONFIGURATION
// ==========================================
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwzs69eBY_-C9b31DL0tLLmibzpZTWIT0hw2KiZi2mFkhe3OKjOYZ-C_tRZRRqJAuNi/exec";

async function sendBookingToSheet(payload, buttonElement) {
    const originalText = buttonElement.innerText;
    buttonElement.disabled = true;
    buttonElement.innerText = "Recording Booking... ⏳";

    if (!GOOGLE_SCRIPT_URL || GOOGLE_SCRIPT_URL.includes("PASTE_YOUR")) {
        alert("Demo Mode: Please paste your Google Apps Script URL in script.js to save to Google Sheets!\n\nRecorded Data:\n" + JSON.stringify(payload, null, 2));
        buttonElement.disabled = false;
        buttonElement.innerText = originalText;
        return true;
    }

    try {
        await fetch(GOOGLE_SCRIPT_URL, {
            method: "POST",
            mode: "no-cors", // Required for Google Apps Script cross-origin requests
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        return true;
    } catch (error) {
        console.error("Submission error:", error);
        alert("Network error while recording booking. Please try again!");
        return false;
    } finally {
        buttonElement.disabled = false;
        buttonElement.innerText = originalText;
    }
}

// ==========================================
// 1. CANVAS SPARKLES & CONFETTI ANIMATION
// ==========================================
const canvas = document.getElementById('sparkleCanvas');
const ctx = canvas ? canvas.getContext('2d') : null;

let particles = [];
const isRequesterPage = document.body.classList.contains('requester-page');

function resizeCanvas() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

class Particle {
    constructor(isConfetti = false) {
        this.isConfetti = isConfetti;
        this.reset();
    }

    reset() {
        if (!canvas) return;
        this.x = Math.random() * canvas.width;
        this.y = this.isConfetti ? Math.random() * -canvas.height : Math.random() * canvas.height;
        this.size = this.isConfetti ? Math.random() * 8 + 4 : Math.random() * 3 + 1;
        this.maxOpacity = Math.random() * 0.8 + 0.2;
        this.opacity = this.isConfetti ? 1 : 0;
        this.fadeSpeed = Math.random() * 0.015 + 0.005;
        this.fadeIn = !this.isConfetti;
        
        if (this.isConfetti) {
            this.speedY = Math.random() * 1.5 + 0.8;
            this.speedX = (Math.random() - 0.5) * 1.5;
            this.rotation = Math.random() * 360;
            this.rotationSpeed = (Math.random() - 0.5) * 4;
            const confettiColors = ['#ff6b6b', '#ffa502', '#2ed573', '#1e90ff', '#9b59b6', '#ff4757'];
            this.color = confettiColors[Math.floor(Math.random() * confettiColors.length)];
        } else {
            this.speedY = -(Math.random() * 0.3 + 0.1);
            this.speedX = 0;
            const pastelColors = ['#ffb7b2', '#ffdac1', '#e2f0cb', '#b5edd4', '#c7ceea'];
            this.color = pastelColors[Math.floor(Math.random() * pastelColors.length)];
        }
    }

    update() {
        if (!canvas) return;
        this.y += this.speedY;
        this.x += this.speedX;

        if (this.isConfetti) {
            this.rotation += this.rotationSpeed;
            if (this.y > canvas.height + 20) {
                this.reset();
                this.y = -20;
            }
        } else {
            if (this.fadeIn) {
                this.opacity += this.fadeSpeed;
                if (this.opacity >= this.maxOpacity) this.fadeIn = false;
            } else {
                this.opacity -= this.fadeSpeed;
                if (this.opacity <= 0) this.reset();
            }
            if (this.y < -10) {
                this.reset();
                this.y = canvas.height + 10;
            }
        }
    }

    draw() {
        if (!ctx) return;
        ctx.save();
        ctx.globalAlpha = Math.max(0, this.opacity);
        ctx.fillStyle = this.color;

        if (this.isConfetti) {
            ctx.translate(this.x, this.y);
            ctx.rotate((this.rotation * Math.PI) / 180);
            ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size * 0.6);
        } else {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }
}

if (canvas) {
    const sparkleCount = 45;
    const confettiCount = isRequesterPage ? 35 : 0;
    for (let i = 0; i < sparkleCount; i++) particles.push(new Particle(false));
    for (let i = 0; i < confettiCount; i++) particles.push(new Particle(true));

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => { p.update(); p.draw(); });
        requestAnimationFrame(animate);
    }
    animate();
}

// ==========================================
// 2. CAROUSEL SCROLL ARROWS LOGIC
// ==========================================
document.querySelectorAll('.carousel-wrapper').forEach(wrapper => {
    const carousel = wrapper.querySelector('.cards-carousel');
    const leftBtn = wrapper.querySelector('.left-arrow');
    const rightBtn = wrapper.querySelector('.right-arrow');

    if (carousel && leftBtn && rightBtn) {
        leftBtn.addEventListener('click', () => carousel.scrollBy({ left: -260, behavior: 'smooth' }));
        rightBtn.addEventListener('click', () => carousel.scrollBy({ left: 260, behavior: 'smooth' }));
    }
});

// ==========================================
// 3. SERVICE PROVIDER REGISTRATION LOGIC
// ==========================================
const contactModal = document.getElementById('contactModal');

window.openBusinessModal = function(category) {
    if (!contactModal) return;
    const catSelect = document.getElementById('businessCategory');
    if (catSelect && category) catSelect.value = category;
    contactModal.classList.add('active');
};

window.closeModal = function() {
    if (contactModal) contactModal.classList.remove('active');
};

window.submitBusinessRegistration = async function(e) {
    e.preventDefault();
    const btn = document.getElementById('businessSubmitBtn');
    const payload = {
        name: document.getElementById('ownerName').value,
        role: "Business Provider",
        eventType: "N/A (Vendor Onboarding)",
        method: "Business Portal Registration",
        selection: document.getElementById('businessName').value,
        agent: document.getElementById('businessAgentCheck').checked ? "Yes" : "No",
        eventDate: "Ongoing Partner",
        notes: `${document.getElementById('businessCategory').value} | ${document.getElementById('businessTier').value}`
    };

    const success = await sendBookingToSheet(payload, btn);
    if (success) {
        alert("🎉 Business registered! Your listing request is now recorded in Your Perfect Day!.");
        document.getElementById('businessRegForm').reset();
        closeModal();
    }
};

// ==========================================
// 4. DYNAMIC EVENT HUB & AI ASSISTANT
// ==========================================
const urlParams = new URLSearchParams(window.location.search);
const currentEventKey = urlParams.get('event') || 'wedding';

const eventThemes = {
    wedding: {
        label: "Wedding & Reception",
        title: "👰 Wedding Planning Hub",
        subtitle: "Congrats on your engagement! How would you like to build your wedding package today?",
        botIntro: "Hello & congratulations on your upcoming wedding! 💍 Let's find your dream vendors. First, <strong>how many guests</strong> are you expecting?",
        bundles: [
            { name: "Crystal Elegance Wedding", desc: "Crystal Palace Ballroom + Artisan Bites + Bloom Floral Decor" },
            { name: "Sunset Garden Wedding", desc: "Sunset Gardens + Royal Feast Caterers + Velvet & Lace" }
        ]
    },
    graduation: {
        label: "Graduation Celebration",
        title: "🎓 Graduation Celebration Hub",
        subtitle: "Congratulations on your academic milestone! Let's throw an unforgettable party:",
        botIntro: "Huge congrats on graduating! 🎓 You earned this celebration. First, <strong>how many guests</strong> are joining the party?",
        bundles: [
            { name: "Scholar's Gala Package", desc: "Grand Ballroom + Royal Feast Buffet + Custom Graduation Stage" },
            { name: "Garden Cap & Gown Bash", desc: "Sunset Gardens + Artisan Finger Foods & Dessert Bar" }
        ]
    },
    proposal: {
        label: "Proposal & Romance",
        title: "💍 Proposal & Romance Hub",
        subtitle: "Ready to pop the question? Let's craft an intimate, unforgettable moment:",
        botIntro: "How exciting! 💕 Let's make sure they say YES. First, <strong>what scale</strong> are you planning for the proposal?",
        bundles: [
            { name: "Starlight Garden Proposal", desc: "Private Sunset Gardens Setup + Bloom & Glow Rose Arch + Candlelit Dinner" },
            { name: "Royal Suite Intimate Dinner", desc: "Crystal Palace Private Terrace + Royal Feast Private Chef" }
        ]
    },
    custom: {
        label: "Custom Event",
        title: "✨ Custom Event Hub",
        subtitle: "Birthdays, galas, or milestones—let's build something extraordinary:",
        botIntro: "Welcome to CaterMatch! ✨ Tell me a bit about your celebration. First, <strong>how many guests</strong> are you expecting?",
        bundles: [
            { name: "Signature Celebration Bundle", desc: "Grand Ballroom + Artisan Bites Catering + Dream Concept Lighting" },
            { name: "Outdoor VIP Party", desc: "Sunset Gardens + Sweet & Savory Co. + Rustic Charm Decor" }
        ]
    }
};

const activeTheme = eventThemes[currentEventKey] || eventThemes.wedding;

// Apply event flavor text on hub.html
const hubTitleEl = document.getElementById('hubTitle');
if (hubTitleEl) {
    hubTitleEl.innerText = activeTheme.title;
    document.getElementById('hubSubtitle').innerText = activeTheme.subtitle;
    const cpLink = document.getElementById('cherryPickLink');
    if (cpLink) cpLink.href = `cherry_pick.html?event=${currentEventKey}`;
}

const gatewaySection = document.getElementById('gatewaySection');
const chatbotSection = document.getElementById('chatbotSection');
const chatMessages = document.getElementById('chatMessages');
const chatOptions = document.getElementById('chatOptions');

let aiSessionData = { guests: '', budget: '', theme: '', selectedBundle: '' };

window.startChatbot = function() {
    gatewaySection.style.display = 'none';
    chatbotSection.style.display = 'block';
    appendBotMessage(activeTheme.botIntro);
    showGuestOptions();
};

function appendBotMessage(text) {
    const msg = document.createElement('div');
    msg.className = 'chat-message bot-msg';
    msg.innerHTML = `<div class="msg-bubble">${text}</div>`;
    chatMessages.appendChild(msg);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function appendUserMessage(text) {
    const msg = document.createElement('div');
    msg.className = 'chat-message user-msg';
    msg.innerHTML = `<div class="msg-bubble">${text}</div>`;
    chatMessages.appendChild(msg);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function showGuestOptions() {
    chatOptions.innerHTML = `
        <button onclick="selectGuests('Intimate (2 - 50 Guests)')" class="chat-chip">Intimate (2 - 50)</button>
        <button onclick="selectGuests('Standard (50 - 150 Guests)')" class="chat-chip">Standard (50 - 150)</button>
        <button onclick="selectGuests('Grand Gala (150+ Guests)')" class="chat-chip">Grand (150+)</button>
    `;
}

window.selectGuests = function(count) {
    aiSessionData.guests = count;
    appendUserMessage(count);
    chatOptions.innerHTML = '';
    setTimeout(() => {
        appendBotMessage(`Got it (${count}). Next, what is your total <strong>budget range</strong>?`);
        chatOptions.innerHTML = `
            <button onclick="selectBudget('$ (Budget-Friendly)')" class="chat-chip">$ (Budget)</button>
            <button onclick="selectBudget('$$ (Mid-Range)')" class="chat-chip">$$ (Mid-Range)</button>
            <button onclick="selectBudget('$$$ (Luxury)')" class="chat-chip">$$$ (Luxury)</button>
        `;
    }, 600);
};

window.selectBudget = function(budget) {
    aiSessionData.budget = budget;
    appendUserMessage(budget);
    chatOptions.innerHTML = '';
    setTimeout(() => {
        appendBotMessage(`Wonderful. Finally, what aesthetic or <strong>vibe</strong> are you dreaming of?`);
        chatOptions.innerHTML = `
            <button onclick="selectTheme('Rustic Garden & Floral')" class="chat-chip">🌱 Rustic Garden</button>
            <button onclick="selectTheme('Modern Ballroom Elegance')" class="chat-chip">✨ Modern Elegance</button>
            <button onclick="selectTheme('Festive & Vibrant')" class="chat-chip">🎉 Festive & Vibrant</button>
        `;
    }, 600);
};

window.selectTheme = function(theme) {
    aiSessionData.theme = theme;
    appendUserMessage(theme);
    chatOptions.innerHTML = '';
    setTimeout(() => {
        appendBotMessage(`Matching ${activeTheme.label} vendors for ${aiSessionData.guests} within ${aiSessionData.budget}... ⏳`);
        setTimeout(() => showBundleResults(), 1200);
    }, 600);
};

function showBundleResults() {
    appendBotMessage(`Here are 2 custom packages tailored for your <strong>${activeTheme.label}</strong>:`);
    const resultsDiv = document.createElement('div');
    resultsDiv.className = 'chat-bundles-grid';
    resultsDiv.innerHTML = activeTheme.bundles.map(b => `
        <div class="bundle-card-mini">
            <h4>${b.name}</h4>
            <p><strong>Includes:</strong> ${b.desc}</p>
            <p style="color: #ff6b6b; font-weight: 600; margin: 0.5rem 0;">Matched to ${aiSessionData.budget}</p>
            <button onclick="openAgentModal('${b.name}')" class="card-btn" style="border:none; cursor:pointer;">Select & Book</button>
        </div>
    `).join('');
    chatMessages.appendChild(resultsDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

window.openAgentModal = function(bundleName) {
    aiSessionData.selectedBundle = bundleName;
    document.getElementById('selectedBundleName').innerText = bundleName;
    document.getElementById('agentModal').classList.add('active');
};

window.closeAgentModal = function() {
    document.getElementById('agentModal').classList.remove('active');
};

window.submitAiBooking = async function(e) {
    e.preventDefault();
    const btn = document.getElementById('aiSubmitBtn');
    const payload = {
        name: document.getElementById('aiBookerName').value,
        role: "Event Haver",
        eventType: activeTheme.label,
        method: "AI Assistant",
        selection: aiSessionData.selectedBundle,
        agent: document.getElementById('aiAgentCheck').checked ? "Yes" : "No",
        eventDate: document.getElementById('aiEventDate').value,
        notes: `${aiSessionData.guests} | ${aiSessionData.budget} | ${aiSessionData.theme}`
    };

    const success = await sendBookingToSheet(payload, btn);
    if (success) {
        alert("✅ Booking confirmed! Your event details have been sent to Your Perfect Day!.");
        closeAgentModal();
        window.location.href = "index.html";
    }
};

// ==========================================
// 5. CHERRY-PICK & FILTER BOOKING LOGIC
// ==========================================
const backToHubLink = document.getElementById('backToHubLink');
if (backToHubLink && urlParams.get('event')) {
    backToHubLink.href = `hub.html?event=${currentEventKey}`;
}

let currentCategory = 'all';
let currentBudget = 'all';
let chosenVendor = '';

window.setCategoryFilter = function(cat, btn) {
    currentCategory = cat;
    btn.parentElement.querySelectorAll('.filter-chip').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    filterVendors();
};

window.setBudgetFilter = function(budget, btn) {
    currentBudget = budget;
    btn.parentElement.querySelectorAll('.filter-chip').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    filterVendors();
};

window.filterVendors = function() {
    const searchInput = document.getElementById('searchInput');
    if (!searchInput) return;
    const query = searchInput.value.toLowerCase();
    document.querySelectorAll('.vendor-item').forEach(item => {
        const catMatch = (currentCategory === 'all' || item.dataset.category === currentCategory);
        const budgetMatch = (currentBudget === 'all' || item.dataset.budget === currentBudget);
        const textMatch = item.dataset.tags.toLowerCase().includes(query) || item.innerText.toLowerCase().includes(query);
        item.style.display = (catMatch && budgetMatch && textMatch) ? 'block' : 'none';
    });
};

window.openVendorBooking = function(vendorName) {
    chosenVendor = vendorName;
    document.getElementById('chosenVendorTitle').innerText = vendorName;
    document.getElementById('vendorBookingModal').classList.add('active');
};

window.closeVendorModal = function() {
    document.getElementById('vendorBookingModal').classList.remove('active');
};

window.submitFilterBooking = async function(e) {
    e.preventDefault();
    const btn = document.getElementById('filterSubmitBtn');
    const payload = {
        name: document.getElementById('filterBookerName').value,
        role: "Event Haver",
        eventType: activeTheme.label,
        method: "Cherry-Pick & Filter",
        selection: chosenVendor,
        agent: document.getElementById('filterAgentCheck').checked ? "Yes" : "No",
        eventDate: document.getElementById('filterEventDate').value,
        notes: document.getElementById('filterNotes').value || "Filtered manually"
    };

    const success = await sendBookingToSheet(payload, btn);
    if (success) {
        alert(`✅ ${chosenVendor} booked! Your request has been recorded.`);
        document.getElementById('filterBookingForm').reset();
        closeVendorModal();
    }
};