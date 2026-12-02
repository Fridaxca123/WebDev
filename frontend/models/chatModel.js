import API_URL from '../config/api.js';
import Session from '../config/session.js';

class ChatModel {
    async sendMessage(message, history = []) {
        const token = Session.token();

        const response = await fetch(`${API_URL}/chat`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                //the backend only allows logged-in clients
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: JSON.stringify({ message, history }),
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
            const error = new Error(errorData.error || `HTTP error! status: ${response.status}`);
            error.status = response.status;
            throw error;
        }

        return response.json();
    }
}

export default ChatModel;
