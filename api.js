// Comprehensive API Interaction Layer
const API_BASE_URL = 'http://localhost:5000/api';

const AI_API = {
    // 1. Core AI Chat Interaction
    async sendMessage(message) {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/chat`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ message })
            });
            const data = await response.json();
            return data.response;
        } catch (error) {
            console.error('Chat API Error:', error);
            return "Connection lost. Please try again later.";
        }
    },

    // 2. Fetch Personalized Student Data
    async getStudentData() {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/student`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            return await response.json();
        } catch (error) {
            console.error('Student Data Error:', error);
            return null;
        }
    },

    // 3. Admissions Eligibility Check
    async checkEligibility(gpa, program) {
        try {
            const response = await fetch(`${API_BASE_URL}/admissions/check`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ gpa, program })
            });
            return await response.json();
        } catch (error) {
            console.error('Admissions Error:', error);
            return { status: "Processing Error" };
        }
    },

    // 4. Academic Helper - Flashcards
    async getFlashcards(content) {
        try {
            const response = await fetch(`${API_BASE_URL}/academic/flashcards`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ content })
            });
            return await response.json();
        } catch (error) {
            console.error('Flashcard Error:', error);
            return { cards: [] };
        }
    },

    // 5. Finance - Add Funds
    async depositFunds(amount) {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/finance/deposit`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ amount })
            });
            return await response.json();
        } catch (error) {
            console.error('Deposit Error:', error);
            return { error: "Transaction failed" };
        }
    },

    // 6. Update Profile State
    async updateStudentData(updates) {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE_URL}/student/update`, {
            method: 'PUT',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(updates)
        });
        return await response.json();
    },

    // --- AUTHENTICATION ---
    async signup(name, email, password) {
        const response = await fetch(`${API_BASE_URL}/auth/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password })
        });
        return await response.json();
    },

    async login(email, password) {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await response.json();
        if (data.token) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
        }
        return data;
    },

    logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        // Use absolute path from root of the server
        const base = window.location.pathname.includes('/pages/') ? '../index.html' : 'index.html';
        window.location.href = base;
    }
};
