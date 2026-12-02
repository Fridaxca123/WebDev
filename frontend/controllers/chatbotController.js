import Session from '../config/session.js';

class ChatbotController {
    constructor(view, model) {
        this.view = view;
        this.model = model;
        //small conversation memory, capped before sending to the backend
        this.history = [];

        this.view.bindSubmit(this.handleSubmit.bind(this));

        //show the bubble only for logged-in clients, and react to login/logout
        this.syncAuth();
        document.addEventListener('auth:changed', () => this.syncAuth());
    }

    syncAuth() {
        const isClient = Session.get()?.user?.role === 'client';
        isClient ? this.view.show() : this.view.hide();
    }

    async handleSubmit(message) {
        this.view.addMessage(message, 'user');
        this.view.clearInput();
        this.view.setLoading(true);
        this.view.showTyping();

        try {
            const data = await this.model.sendMessage(message, this.history);
            this.view.clearTyping();
            this.view.addMessage(data.reply, 'bot');

            this.history.push(
                { role: 'user', content: message },
                { role: 'assistant', content: data.reply }
            );
            this.history = this.history.slice(-8);
        } catch (error) {
            this.view.clearTyping();

            if (error.status === 401 || error.status === 403) {
                this.view.addMessage('Please log in as a client to use the assistant.', 'bot');
                return;
            }

            this.view.addMessage(error.message || 'Sorry, something went wrong. Please try again.', 'bot');
        } finally {
            this.view.setLoading(false);
        }
    }
}

export default ChatbotController;
