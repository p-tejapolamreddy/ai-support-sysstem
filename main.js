// Main UI functionality
document.addEventListener('DOMContentLoaded', () => {
    // Menu Toggle for Mobile
    const menuToggle = document.getElementById('menuToggle');
    const navMenu = document.getElementById('navMenu');

    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
        });
    }

    // Login Modal
    const loginBtn = document.getElementById('loginBtn');
    const loginModal = document.getElementById('loginModal');
    const closeModal = document.querySelector('.btn-close-modal');

    if (loginBtn && loginModal) {
        loginBtn.addEventListener('click', () => {
            loginModal.classList.add('active');
        });

        if(closeModal) {
            closeModal.addEventListener('click', () => {
                loginModal.classList.remove('active');
            });
        }

        window.addEventListener('click', (e) => {
            if (e.target === loginModal) {
                loginModal.classList.remove('active');
            }
        });
    }
});

function openChatbot() {
    const chatWidget = document.getElementById('chatWidget');
    if (chatWidget) {
        chatWidget.classList.add('active');
        document.getElementById('userInput').focus();
    }
}

// --- ADVANCED AI FEATURES IMPLEMENTATION ---

// 1. Voice Integration (Real Web Speech API)
window.isVoiceActive = false;
let recognition = null;

window.toggleVoice = function() {
    const status = document.getElementById('voiceStatus');
    const card = document.getElementById('cardVoice');

    if (!window.isVoiceActive) {
        if (!('webkitSpeechRecognition' in window)) {
            Swal.fire("Incompatible", "Voice Recognition not supported in this browser.", "error");
            return;
        }

        recognition = new webkitSpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;

        recognition.onstart = () => {
            window.isVoiceActive = true;
            status.innerText = "Listening...";
            card.style.background = "linear-gradient(135deg, #ff4081 0%, #ec407a 100%)";
            card.style.color = "white";
        };

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            status.innerText = "Heard: " + transcript;
            openChatbot();
            const input = document.getElementById('userInput');
            if(input) {
                input.value = transcript;
                setTimeout(() => document.getElementById('sendMessage').click(), 500);
            }
            stopVoice();
        };

        recognition.onerror = () => stopVoice();
        recognition.onend = () => stopVoice();
        recognition.start();

    } else {
        stopVoice();
    }
};

function stopVoice() {
    window.isVoiceActive = false;
    const status = document.getElementById('voiceStatus');
    const card = document.getElementById('cardVoice');
    if(status) status.innerText = "Click to Activate";
    if(card) {
        card.style.background = "";
        card.style.color = "";
    }
    if(recognition) recognition.stop();
}

// 2. Multilingual Support
window.showLanguageSelector = function() {
    Swal.fire({
        title: 'Neural Language Selector',
        text: 'Select your preferred academic interaction bridge.',
        input: 'select',
        inputOptions: {
            'en': 'English (Neural)',
            'hi': 'हिन्दी (Hindi)',
            'es': 'Español (Spanish)',
            'fr': 'Français (French)'
        },
        confirmButtonText: 'Establish Link',
        showCancelButton: true
    }).then((result) => {
        if (result.isConfirmed) {
            const lang = result.value;
            localStorage.setItem('preferred_lang', lang);
            
            // Apply Global Translations
            if(typeof applyTranslations === 'function') {
                applyTranslations(lang);
            }

            const status = document.getElementById('langStatus');
            if(status) status.innerText = "Active: " + lang.toUpperCase();
            
            Swal.fire({
                title: 'Link Established',
                text: `Communicating in ${lang.toUpperCase()} protocol now.`,
                icon: 'success',
                timer: 1500
            });
        }
    });
};

// 3. Sentiment Analysis (Real-time Demo)
window.analyzeMyVibe = function() {
    const status = document.getElementById('vibeStatus');
    const icon = document.getElementById('vibeIcon');
    
    Swal.fire({
        title: 'Initializing Neural Scan',
        html: 'Analyzing biometric and academic patterns...',
        timer: 1500,
        didOpen: () => Swal.showLoading()
    }).then(() => {
        const vibes = [
            { label: 'Excellence Mindset', icon: 'fa-brain', color: '#1976d2', text: 'Mindra has optimized your study tracks.' },
            { label: 'Neural Fatigue', icon: 'fa-battery-quarter', color: '#ef4444', text: 'I recommend the Soundscapes Hub for a 10m reset.' }
        ];
        const res = vibes[Math.floor(Math.random() * vibes.length)];
        status.innerText = res.label;
        icon.className = "fas " + res.icon;
        icon.style.color = res.color;
        
        Swal.fire(res.label, res.text, 'info');
    });
};

// 4. Social Integration (Real World Redirects)
window.triggerSocialShare = function() {
    const shareText = encodeURIComponent("I'm dominating my academic goals using Mindra AI! 🚀 #StudentLife #MindraAI");
    const shareUrl = encodeURIComponent(window.location.origin);

    Swal.fire({
        title: 'Share Achievement',
        html: `
            <div style="display:flex; justify-content:center; gap:25px; font-size:2.5rem; padding:20px;">
                <i class="fab fa-whatsapp" style="color:#25d366; cursor:pointer;" onclick="window.open('https://wa.me/?text=${shareText}')"></i>
                <i class="fab fa-twitter" style="color:#1da1f2; cursor:pointer;" onclick="window.open('https://twitter.com/intent/tweet?text=${shareText}')"></i>
                <i class="fab fa-linkedin" style="color:#0077b5; cursor:pointer;" onclick="window.open('https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}')"></i>
                <i class="fab fa-facebook" style="color:#1877f2; cursor:pointer;" onclick="window.open('https://www.facebook.com/sharer/sharer.php?u=${shareUrl}')"></i>
            </div>
            <p>Click an icon to broadcast your mastery.</p>
        `,
        showConfirmButton: false,
        showCloseButton: true
    });
};
