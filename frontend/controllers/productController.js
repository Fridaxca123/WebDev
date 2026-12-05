import Session from '../config/session.js';

class ProductController {
    constructor(view, model, cartModel = null, loginView = null) {
        this.view = view;
        this.model = model;
        this.cartModel = cartModel;
        this.loginView = loginView;

        this.view.bindRegisterProduct(this.handleSaveProduct.bind(this));
        this.view.bindDeleteProduct(this.handleDeleteProduct.bind(this));
        this.view.bindChangeProduct(this.handleEditProduct.bind(this));
        this.view.bindAddToCart(this.handleAddToCart.bind(this));

        //login/logout changes the role, so reload the list and the controls
        document.addEventListener('auth:changed', () => this.loadProducts());

        this.loadProducts();
    }

    isAdmin() {
        return Session.get()?.user?.role === 'admin';
    }

    isClient() {
        return Session.get()?.user?.role === 'client';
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

    async handleAddToCart(productId) {
        if (!this.isClient()) {
            this.view.showNotice('Log in as a client to add products to your bag.', 'error');
            this.loginView?.openModal();
            return;
        }

        try {
            const cart = await this.cartModel.addItem(productId, 1);
            //updates the bag badge in the header
            document.dispatchEvent(new CustomEvent('cart:changed', { detail: cart }));
            this.view.showNotice('Added to your bag.');
        } catch (error) {
            if (error.status === 401) {
                Session.clear();
                document.dispatchEvent(new CustomEvent('auth:changed'));
                this.view.showNotice('Your session expired. Please log in again.', 'error');
                return;
            }
            this.view.showNotice(error.message || 'Could not add this product.', 'error');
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
