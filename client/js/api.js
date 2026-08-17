const API_URL = 'http://localhost:5000/api';

const api = {
    async register(username, password) {
        try {
            const res = await fetch(`${API_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Registration failed');
            this.setToken(data.token, data.username);
            return data;
        } catch (error) {
            throw error;
        }
    },

    async login(username, password) {
        try {
            const res = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Login failed');
            this.setToken(data.token, data.username);
            return data;
        } catch (error) {
            throw error;
        }
    },

    setToken(token, username) {
        localStorage.setItem('racing_token', token);
        localStorage.setItem('racing_username', username);
    },

    getToken() {
        return localStorage.getItem('racing_token');
    },

    getUsername() {
        return localStorage.getItem('racing_username');
    },

    logout() {
        localStorage.removeItem('racing_token');
        localStorage.removeItem('racing_username');
    },

    isLoggedIn() {
        return !!this.getToken();
    },

    async getLeaderboard() {
        try {
            const res = await fetch(`${API_URL}/scores`);
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Failed to fetch leaderboard');
            return data;
        } catch (error) {
            console.error(error);
            return [];
        }
    },

    async saveScore(score) {
        if (!this.isLoggedIn()) return;
        
        try {
            const res = await fetch(`${API_URL}/scores`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.getToken()}`
                },
                body: JSON.stringify({ score })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Failed to save score');
            return data;
        } catch (error) {
            console.error(error);
        }
    }
};
