// Chatbot Widget Logic
document.addEventListener('DOMContentLoaded', () => {
    const chatToggle = document.getElementById('chatToggle');
    const chatWidget = document.getElementById('chatWidget');
    const closeChat = document.getElementById('closeChat');
    const sendMessage = document.getElementById('sendMessage');
    const userInput = document.getElementById('userInput');
    const chatMessages = document.getElementById('chatMessages');
    const notificationBadge = document.querySelector('.notification-badge');

    // Toggle Chat Widget
    if (chatToggle && chatWidget) {
        chatToggle.addEventListener('click', () => {
            chatWidget.classList.toggle('active');
            if (chatWidget.classList.contains('active')) {
                userInput.focus();
                if (notificationBadge) notificationBadge.style.display = 'none';
            }
        });
    }

    if (closeChat && chatWidget) {
        closeChat.addEventListener('click', () => {
            chatWidget.classList.remove('active');
        });
    }

    // Send Message Logic
    const handleSend = async () => {
        const text = userInput.value.trim();
        if (!text) return;

        // Append User Message
        appendMessage('user', text);
        userInput.value = '';

        // Append Typing Indicator
        const lang = localStorage.getItem('preferred_lang') || 'en';
        const thinkingText = (translations[lang] && translations[lang].thinking) || 'Mindra is thinking...';
        const botId = appendMessage('bot', thinkingText, true);

        try {
            // Get AI Response
            const response = await AI_API.sendMessage(text);
            updateMessage(botId, response);

            // Real-world TTS (if voice active or preferred)
            if (window.isVoiceActive || localStorage.getItem('voice_enabled') === 'true') {
                const utterance = new SpeechSynthesisUtterance(response);
                const lang = localStorage.getItem('preferred_lang') || 'en';
                utterance.lang = lang === 'hi' ? 'hi-IN' : lang === 'es' ? 'es-ES' : 'en-US';
                window.speechSynthesis.speak(utterance);
            }

            // Sentiment Color Shift (Simulated for Widget)
            const botMsg = document.getElementById(botId);
            if(response.includes('Compassionate')) botMsg.style.borderLeft = "4px solid #ffb300";
            else if(response.includes('Synergy')) botMsg.style.borderLeft = "4px solid #4caf50";

        } catch (error) {
            const lang = localStorage.getItem('preferred_lang') || 'en';
            const errorText = (translations[lang] && translations[lang].error_neural) || "Neural link interrupted. Please try again.";
            updateMessage(botId, errorText);
        }
    };

    if (sendMessage) {
        sendMessage.addEventListener('click', handleSend);
    }

    if (userInput) {
        userInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleSend();
        });
    }

    // Helper Functions
    function appendMessage(sender, text, isTyping = false) {
        const msgDiv = document.createElement('div');
        const id = 'msg-' + Math.random().toString(36).substr(2, 9);
        msgDiv.id = id;
        msgDiv.className = `message ${sender}`;
        msgDiv.innerHTML = `
            <div class="message-content">${text}</div>
            <span class="message-time">${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        `;
        chatMessages.appendChild(msgDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        return id;
    }

    function updateMessage(id, text) {
        const msgDiv = document.getElementById(id);
        if (msgDiv) {
            msgDiv.querySelector('.message-content').innerText = text;
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }
    }
});

// Global function for suggestion chips
function setInput(text) {
    const userInput = document.getElementById('userInput');
    if (userInput) {
        userInput.value = text;
        userInput.focus();
    }
}
