import Session from '../config/session.js';
import CartModel from '../models/cartModel.js';

class Header {
    render(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;

        container.innerHTML = `
            <nav class="flex items-center justify-between w-full px-4 md:px-8 py-4">
                <div class="flex items-center gap-10">
                    <img class="nav-icon" src="images/icon.png" alt="Store logo">
                    <h2>Store</h2>
                </div>
                <div class="flex flex-1 items-center justify-center gap-4 md:gap-20 min-w-0">
                    <a href="./main.html" class="nav-link">Home</a>
                    <a href="./shop.html" class="nav-link">Shop</a>
                </div>
                <div class="flex items-center gap-6 md:gap-8">
                    <button class="nav-btn" type="button" aria-label="Search">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"
                            stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <circle cx="11" cy="11" r="8"></circle>
                            <path d="m21 21-4.3-4.3"></path>
                        </svg>
                    </button>
                    <a href="./cart.html" class="nav-btn nav-cart" aria-label="Shopping bag" title="Cart">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"
                            stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"></path>
                            <path d="M3 6h18"></path>
                            <path d="M16 10a4 4 0 0 1-8 0"></path>
                        </svg>
                        <span id="cart-count" class="cart-badge" hidden>0</span>
                    </a>
                    <div id="auth-area" class="flex items-center gap-3"></div>
                </div>
            </nav>
        `;

        this.cartBadge = document.getElementById('cart-count');
        this.bindCartCount();
    }

    bindCartCount() {
        //other controllers dispatch this after every cart change
        document.addEventListener('cart:changed', (event) => this.refreshCartCount(event.detail));
        //logging in or out changes which cart is visible
        document.addEventListener('auth:changed', () => this.refreshCartCount());
        this.refreshCartCount();
    }

    async refreshCartCount(cart) {
        const badge = this.cartBadge;
        if (!badge) return;

        //carts belong to client accounts only
        if (Session.get()?.user?.role !== 'client') {
            badge.hidden = true;
            return;
        }

        let count = cart?.item_count;
        if (count === undefined) {
            try {
                count = (await new CartModel().getCart()).item_count;
            } catch {
                count = 0;
            }
        }

        badge.textContent = count > 99 ? '99+' : String(count);
        badge.hidden = count === 0;
    }
}

export default Header;
