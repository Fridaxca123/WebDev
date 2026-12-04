import API_URL from '../config/api.js';
import Session from '../config/session.js';

class ProductModel {
    //adds the JWT to write requests so the backend can check the user's role
    //NOTE: no Content-Type here, the browser sets the multipart boundary for FormData
    authHeaders() {
        const token = Session.token();
        return {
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

    async registerProduct(product_name, price, quantity, image) {
        const formData = new FormData();
        formData.append('product_name', product_name);
        formData.append('price', price);
        formData.append('quantity', quantity);
        if (image) formData.append('image', image);

        const response = await fetch(`${API_URL}/products`, {
            method: 'POST',
            headers: this.authHeaders(),
            body: formData,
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

    async changeProduct(product_id, productData, image) {
        const formData = new FormData();
        Object.entries(productData).forEach(([key, value]) => formData.append(key, value));
        //only send a file when the admin picked a new one; otherwise the backend keeps the old image
        if (image) formData.append('image', image);

        const response = await fetch(`${API_URL}/products/${product_id}`, {
            method: 'PATCH',
            headers: this.authHeaders(),
            body: formData,
        });
        return this.handleResponse(response);
    }
}

export default ProductModel;
