import Session from '../config/session.js';

class CartController {
    constructor(view, model, loginView) {
        this.view = view;
        this.model = model;
        this.loginView = loginView;

        this.cart = null;
        this.busy = false;

        this.view.bindActions({
            onIncrease: (productId) => this.changeQuantity(productId, 1),
            onDecrease: (productId) => this.changeQuantity(productId, -1),
            onRemove: (productId) => this.removeItem(productId),
            onClear: () => this.clearCart(),
            onLogin: () => this.loginView?.openModal(),
        });

        document.addEventListener('auth:changed', () => this.syncAuth());
        this.syncAuth();
    }

    isClient() {
        return Session.get()?.user?.role === 'client';
    }

    syncAuth() {
        if (!this.isClient()) {
            this.cart = null;
            Session.get()?.user ? this.view.renderRestricted() : this.view.renderLoggedOut();
            return;
        }
        this.loadCart();
    }

    async loadCart() {
        this.view.renderLoading();
        try {
            const cart = await this.model.getCart();
            this.applyCart(cart);
        } catch (error) {
            this.handleError(error, 'Could not load your cart.');
        }
    }

    applyCart(cart) {
        this.cart = cart;
        this.view.renderCart(cart);
        //the header badge listens for this
        document.dispatchEvent(new CustomEvent('cart:changed', { detail: cart }));
    }

    findItem(productId) {
        return this.cart?.items.find((item) => Number(item.product_id) === productId);
    }

    async changeQuantity(productId, delta) {
        if (this.busy) return;

        const item = this.findItem(productId);
        if (!item) return;

        const quantity = item.quantity + delta;
        if (quantity < 1) return;

        await this.run(() => this.model.updateItem(productId, quantity));
    }

    async removeItem(productId) {
        if (this.busy) return;
        await this.run(() => this.model.removeItem(productId));
    }

    async clearCart() {
        if (this.busy || !this.cart?.item_count) return;
        await this.run(() => this.model.clearCart());
    }

    async run(action) {
        this.busy = true;
        this.view.setBusy(true);
        this.view.clearStatus();

        try {
            const cart = await action();
            this.applyCart(cart);
        } catch (error) {
            this.handleError(error, 'Could not update your cart.');
        } finally {
            this.busy = false;
            this.view.setBusy(false);
        }
    }

    handleError(error, fallback) {
        //expired or invalid token: reset the session and show the login prompt
        if (error.status === 401) {
            Session.clear();
            document.dispatchEvent(new CustomEvent('auth:changed'));
            this.view.showStatus('Your session expired. Please log in again.');
            return;
        }

        if (error.status === 403) {
            this.view.renderRestricted();
            return;
        }

        this.view.showStatus(error.message || fallback);
    }
}

export default CartController;
