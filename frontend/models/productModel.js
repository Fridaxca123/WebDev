import API_URL from '../config/api.js';
import Session from '../config/session.js';

class ProductModel {
    //adds the JWT to write requests so the backend can check the user's role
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
            throw error;
        }
        return response.json();
    }

    async registerProduct(product_name, price, quantity) {
        const response = await fetch(`${API_URL}/products`, {
            method: 'POST',
            headers: this.authHeaders(),
            body: JSON.stringify({ product_name, price, quantity }),
        });
        return this.handleResponse(response);
    }

    async deleteProduct(product_id) {
        const response = await fetch(`${API_URL}/products/${product_id}`, {
            method: 'DELETE',
            headers: this.authHeaders(),
        });
        return this.handleResponse(response);
    }

    async getProducts() {
        const response = await fetch(`${API_URL}/products`);
        return this.handleResponse(response);
    }

    async changeProduct(product_id, productData) {
        const response = await fetch(`${API_URL}/products/${product_id}`, {
            method: 'PATCH',
            headers: this.authHeaders(),
            body: JSON.stringify(productData),
        });
        return this.handleResponse(response);
    }
}

export default ProductModel;
