//floating chat bubble + panel, injected so it works on every page
class ChatbotView {
    constructor() {
        this.inject();

        this.widget = document.getElementById('chat-widget');
        this.toggleBtn = document.getElementById('chat-toggle');
        this.closeBtn = document.getElementById('chat-close');
        this.panel = document.getElementById('chat-panel');
        this.messages = document.getElementById('chat-messages');
        this.form = document.getElementById('chat-form');
        this.input = document.getElementById('chat-input');
        this.sendBtn = document.getElementById('chat-send');

        this.bindEvents();
        this.addMessage('Hi! I am your beauty assistant. Ask me for a product recommendation.', 'bot');
    }

    inject() {
        if (document.getElementById('chat-widget')) return;

        const widget = document.createElement('div');
        widget.id = 'chat-widget';
        widget.className = 'chat-widget';
        //hidden until a client is logged in (see ChatbotController.syncAuth)
        widget.hidden = true;
        widget.innerHTML = `
            <div id="chat-panel" class="chat-panel">
                <div class="chat-header">
                    <img class="chat-header-icon" src="images/icon.png" alt="">
                    <div class="chat-header-text">
                        <h3>Beauty Assistant</h3>
                        <p>Ask me for a recommendation</p>
                    </div>
                    <button id="chat-close" class="chat-close" type="button" aria-label="Close chat">&times;</button>
                </div>

                <div id="chat-messages" class="chat-messages" aria-live="polite"></div>

                <form id="chat-form" class="chat-form">
                    <input id="chat-input" type="text" placeholder="Type a message..." maxlength="500"
                        autocomplete="off" aria-label="Chat message">
                    <button id="chat-send" type="submit">Send</button>
                </form>
            </div>

            <button id="chat-toggle" class="chat-toggle" type="button" aria-label="Open chat" aria-expanded="false">
                <img src="images/icon.png" alt="">
            </button>
        `;
        document.body.appendChild(widget);
    }

    bindEvents() {
        this.toggleBtn.addEventListener('click', () => this.toggle());
        this.closeBtn.addEventListener('click', () => this.close());
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && this.isOpen()) this.close();
        });
    }

    bindSubmit(handler) {
        this.form.addEventListener('submit', (event) => {
            event.preventDefault();
            const message = this.input.value.trim();
            if (!message) return;
            handler(message);
        });
    }

    isOpen() {
        return this.panel.classList.contains('open');
    }

    open() {
        this.panel.classList.add('open');
        this.toggleBtn.setAttribute('aria-expanded', 'true');
        this.input.focus();
        this.scrollToBottom();
    }

    close() {
        this.panel.classList.remove('open');
        this.toggleBtn.setAttribute('aria-expanded', 'false');
    }

    toggle() {
        this.isOpen() ? this.close() : this.open();
    }

    show() {
        this.widget.hidden = false;
    }

    hide() {
        this.widget.hidden = true;
        this.close();
        this.clearTyping();
    }

    clearInput() {
        this.input.value = '';
    }

    setLoading(loading) {
        this.input.disabled = loading;
        this.sendBtn.disabled = loading;
        if (!loading) this.input.focus();
    }

    addMessage(text, sender) {
        const message = document.createElement('div');
        message.className = `chat-msg ${sender}`;
        //textContent, not innerHTML: user input and model output are untrusted
        message.textContent = text;
        this.messages.appendChild(message);
        this.scrollToBottom();
    }

    showTyping() {
        this.clearTyping();
        const typing = document.createElement('div');
        typing.id = 'chat-typing';
        typing.className = 'chat-msg bot chat-typing';
        typing.innerHTML = '<span></span><span></span><span></span>';
        this.messages.appendChild(typing);
        this.scrollToBottom();
    }

    clearTyping() {
        document.getElementById('chat-typing')?.remove();
    }

    scrollToBottom() {
        this.messages.scrollTop = this.messages.scrollHeight;
    }
}

export default ChatbotView;
