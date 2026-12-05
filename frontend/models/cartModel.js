import API_URL from '../config/api.js';
import Session from '../config/session.js';

class CartModel {
    //the cart API only accepts client tokens
    authHeaders() {
        const token = Session.token();
        return {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        };
    }

    async handleResponse(response) {
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
            const error = new Error(errorData.error || `HTTP error! status: ${response.status}`);
            error.status = response.status;
            error.data = errorData;
            throw error;
        }
        return response.json();
    }

    async getCart() {
        const response = await fetch(`${API_URL}/cart`, {
            headers: this.authHeaders(),
        });
        return this.handleResponse(response);
    }

    async addItem(product_id, quantity = 1) {
        const response = await fetch(`${API_URL}/cart/items`, {
            method: 'POST',
            headers: this.authHeaders(),
            body: JSON.stringify({ product_id, quantity }),
        });
        return this.handleResponse(response);
    }

    async updateItem(product_id, quantity) {
        const response = await fetch(`${API_URL}/cart/items/${product_id}`, {
            method: 'PATCH',
            headers: this.authHeaders(),
            body: JSON.stringify({ quantity }),
        });
        return this.handleResponse(response);
    }

    async removeItem(product_id) {
        const response = await fetch(`${API_URL}/cart/items/${product_id}`, {
            method: 'DELETE',
            headers: this.authHeaders(),
        });
        return this.handleResponse(response);
    }

    async clearCart() {
        const response = await fetch(`${API_URL}/cart`, {
            method: 'DELETE',
            headers: this.authHeaders(),
        });
        return this.handleResponse(response);
    }
}

export default CartModel;
