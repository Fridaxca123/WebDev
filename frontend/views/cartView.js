import API_URL from '../config/api.js';

class CartView {
    constructor() {
        this.itemsEl = document.getElementById('cart-items');
        this.summaryEl = document.getElementById('cart-summary');
        this.statusEl = document.getElementById('cart-status');
    }

    escapeHtml(value) {
        return String(value).replace(/[&<>"']/g, (char) => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;',
        }[char]));
    }

    imageSrc(image_url) {
        if (!image_url) return 'images/products.jpg';
        return /^https?:\/\//.test(image_url) ? image_url : `${API_URL}/${image_url.replace(/^\/+/, '')}`;
    }

    money(value) {
        return `$${Number(value || 0).toFixed(2)}`;
    }

    bindActions({ onIncrease, onDecrease, onRemove, onClear, onLogin }) {
        this.itemsEl.addEventListener('click', (event) => {
            if (event.target.closest('#cart-login-btn')) {
                onLogin();
                return;
            }

            const button = event.target.closest('[data-action]');
            if (!button || button.disabled) return;

            const productId = Number(button.dataset.id);
            if (button.dataset.action === 'increase') onIncrease(productId);
            if (button.dataset.action === 'decrease') onDecrease(productId);
            if (button.dataset.action === 'remove') onRemove(productId);
        });

        this.summaryEl.addEventListener('click', (event) => {
            if (event.target.closest('#clear-cart-btn')) onClear();
        });
    }

    setBusy(busy) {
        this.itemsEl.classList.toggle('busy', busy);
        this.summaryEl.classList.toggle('busy', busy);
    }

    clearStatus() {
        this.statusEl.textContent = '';
        this.statusEl.className = 'cart-status';
    }

    showStatus(message, type = 'error') {
        this.statusEl.textContent = message;
        this.statusEl.className = `cart-status ${type}`;
    }

    renderLoading() {
        this.clearStatus();
        this.itemsEl.innerHTML = '<p class="cart-muted">Loading your cart...</p>';
        this.summaryEl.innerHTML = '';
    }

    renderLoggedOut() {
        this.clearStatus();
        this.itemsEl.innerHTML = `
            <div class="cart-empty">
                <h2>Log in to see your bag</h2>
                <p>Log in with a client account to add products and keep them here.</p>
                <button id="cart-login-btn" class="btn-primary" type="button">Log in</button>
            </div>
        `;
        this.summaryEl.innerHTML = '';
    }

    renderRestricted() {
        this.clearStatus();
        this.itemsEl.innerHTML = `
            <div class="cart-empty">
                <h2>The bag is for clients</h2>
                <p>Admin accounts manage products. Log in with a client account to shop.</p>
            </div>
        `;
        this.summaryEl.innerHTML = '';
    }

    renderCart(cart) {
        this.clearStatus();

        const items = cart?.items || [];
        this.itemsEl.innerHTML = '';

        if (items.length === 0) {
            this.itemsEl.innerHTML = `
                <div class="cart-empty">
                    <h2>Your bag is empty</h2>
                    <p>Find something you love and it will show up here.</p>
                    <a href="./shop.html" class="btn-primary cart-link-btn">Continue shopping</a>
                </div>
            `;
            this.summaryEl.innerHTML = '';
            return;
        }

        items.forEach((item) => this.itemsEl.appendChild(this.createItem(item)));
        this.renderSummary(cart);
    }

    createItem(item) {
        const productId = Number(item.product_id);
        const name = this.escapeHtml(item.product_name);
        const image = this.escapeHtml(this.imageSrc(item.image_url));
        const canDecrease = item.quantity > 1;
        const canIncrease = item.quantity < (item.stock ?? Infinity);

        const row = document.createElement('article');
        row.className = 'cart-item';
        row.innerHTML = `
            <img class="cart-item-img" src="${image}" alt="${name}">
            <div class="cart-item-info">
                <h3>${name}</h3>
                <p class="cart-item-price">${this.money(item.price)} each</p>
                <div class="cart-qty" aria-label="Quantity">
                    <button type="button" class="cart-qty-btn" data-action="decrease" data-id="${productId}"
                        aria-label="Decrease quantity" ${canDecrease ? '' : 'disabled'}>&minus;</button>
                    <span class="cart-qty-value">${item.quantity}</span>
                    <button type="button" class="cart-qty-btn" data-action="increase" data-id="${productId}"
                        aria-label="Increase quantity" ${canIncrease ? '' : 'disabled'}>+</button>
                </div>
            </div>
            <div class="cart-item-side">
                <strong class="cart-item-subtotal">${this.money(item.subtotal)}</strong>
                <button type="button" class="cart-remove" data-action="remove" data-id="${productId}">Remove</button>
            </div>
        `;
        return row;
    }

    renderSummary(cart) {
        this.summaryEl.innerHTML = `
            <h2>Order Summary</h2>
            <div class="summary-row">
                <span>Items</span>
                <span>${cart.item_count}</span>
            </div>
            <div class="summary-row summary-total">
                <span>Total</span>
                <strong>${this.money(cart.total)}</strong>
            </div>
            <button id="clear-cart-btn" class="btn-secondary" type="button">Clear cart</button>
            <a href="./shop.html" class="cart-continue">Continue shopping</a>
        `;
    }
}

export default CartView;
