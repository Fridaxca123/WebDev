import Session from '../config/session.js';

class ProductController {
    constructor(view, model) {
        this.view = view;
        this.model = model;

        this.view.bindRegisterProduct(this.handleSaveProduct.bind(this));
        this.view.bindDeleteProduct(this.handleDeleteProduct.bind(this));
        this.view.bindChangeProduct(this.handleEditProduct.bind(this));

        //login/logout changes the role, so reload the list and the controls
        document.addEventListener('auth:changed', () => this.loadProducts());

        this.loadProducts();
    }

    isAdmin() {
        return Session.get()?.user?.role === 'admin';
    }

    async loadProducts() {
        const isAdmin = this.isAdmin();
        this.view.showAdminControls(isAdmin);

        try {
            const products = await this.model.getProducts();
            this.view.renderProducts(products, isAdmin);
        } catch (error) {
            this.view.showError(error.message);
        }
    }

    handleAuthError(error) {
        //expired/invalid token: clear the session and restore the logged-out UI
        if (error.status === 401) {
            Session.clear();
            document.dispatchEvent(new CustomEvent('auth:changed'));
        }
        this.view.showError(error.message);
    }

    async handleSaveProduct(mode) {
        const { product_id, product_name, price, quantity, image } = this.view.getFormData();

        if (!product_name.trim() || price === '' || quantity === '') {
            this.view.showError('All fields are required');
            return;
        }

        //the backend requires an image when registering a new product
        if (mode !== 'edit' && !image) {
            this.view.showError('Product image is required');
            return;
        }

        const parsedPrice = Number(price);
        const parsedQuantity = Number(quantity);

        if (!Number.isFinite(parsedPrice) || parsedPrice < 0 || !Number.isInteger(parsedQuantity) || parsedQuantity < 0) {
            this.view.showError('Invalid price or quantity');
            return;
        }

        try {
            if (mode === 'edit' && product_id) {
                await this.model.changeProduct(Number(product_id), {
                    product_name: product_name.trim(),
                    price: parsedPrice,
                    quantity: parsedQuantity,
                }, image);
            } else {
                await this.model.registerProduct(product_name.trim(), parsedPrice, parsedQuantity, image);
            }
            this.view.showSuccess();
            this.loadProducts();
        } catch (error) {
            this.handleAuthError(error);
        }
    }

    async handleDeleteProduct(productId) {
        try {
            await this.model.deleteProduct(Number(productId));
            this.loadProducts();
        } catch (error) {
            this.handleAuthError(error);
        }
    }

    handleEditProduct(product) {
        this.view.openModalForEdit(product);
    }
}

export default ProductController;
