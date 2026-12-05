import API_URL from '../config/api.js';

class ProductView {
    constructor() {
        this.list = document.getElementById('products-list');
        this.registerBtn = document.getElementById('register-product-btn');
        this.modal = document.getElementById('product-modal');
        this.closeBtn = document.getElementById('close-product-modal');
        this.form = document.getElementById('product-form');
        this.modalContent = this.modal.querySelector('.modal-content');
        this.modalTitle = document.getElementById('product-modal-title');
        this.modalSubmit = document.getElementById('product-modal-submit');
        this.productIdInput = document.getElementById('product-id');
        this.imageInput = document.getElementById('product-image');
        this.imagePreview = document.getElementById('product-image-preview');

        this.previewObjectUrl = null;
        this.mode = 'register';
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

    //turn the stored relative path into a URL the browser can load
    imageSrc(image_url) {
        if (!image_url) return 'images/products.jpg';
        if (/^https?:\/\//.test(image_url)) return image_url;
        return `${API_URL}/${image_url.replace(/^\/+/, '')}`;
    }

    renderProducts(products, isAdmin = false) {
        this.list.innerHTML = '';

        if (products.length === 0) {
            this.list.innerHTML = '<p>No products found.</p>';
            return;
        }

        products.forEach(product => {
            const card = document.createElement('div');
            card.className = 'border p-4 rounded shadow bg-white';
            //keep the raw values as data attributes so edit doesn't have to parse the DOM
            card.dataset.id = product.product_id;
            card.dataset.name = product.product_name;
            card.dataset.price = product.price;
            card.dataset.quantity = product.quantity;
            card.dataset.imageUrl = product.image_url || '';

            const name = this.escapeHtml(product.product_name);
            const image = this.escapeHtml(this.imageSrc(product.image_url));
            const price = Number(product.price).toFixed(2);
            const inStock = Number(product.quantity) > 0;

            //admins get edit/delete, clients get add-to-cart
            let actions = '';
            if (isAdmin) {
                actions = `
                    <button class="btn-primary btn-sm btn-edit" data-id="${product.product_id}">Edit</button>
                    <button class="btn-primary btn-sm btn-delete" data-id="${product.product_id}">Delete</button>
                `;
            } else if (inStock) {
                actions = `<button class="btn-primary btn-sm btn-add" data-id="${product.product_id}">Add to cart</button>`;
            }

            card.innerHTML = `
                <img class="product-card-img" src="${image}" alt="${name}">
                <h3 class="font-bold">${name}</h3>
                <p class="product-price">$${price}</p>
                <p class="product-stock">${inStock ? `${product.quantity} in stock` : 'Out of stock'}</p>
                <div class="product-actions">${actions}</div>
            `;
            this.list.appendChild(card);
        });
    }

    //hides the "Register Product" button for non-admin users
    showAdminControls(isAdmin) {
        if (this.registerBtn) {
            this.registerBtn.style.display = isAdmin ? '' : 'none';
        }
    }

    openModal() {
        this.modal.style.display = 'flex';
    }

    closeModal() {
        this.modal.style.display = 'none';
    }

    revokePreview() {
        if (this.previewObjectUrl) {
            URL.revokeObjectURL(this.previewObjectUrl);
            this.previewObjectUrl = null;
        }
    }

    showPreview(src) {
        if (!this.imagePreview) return;
        this.imagePreview.src = src;
        this.imagePreview.style.display = 'block';
    }

    hidePreview() {
        this.revokePreview();
        if (!this.imagePreview) return;
        this.imagePreview.removeAttribute('src');
        this.imagePreview.style.display = 'none';
    }

    clearForm() {
        this.form.reset();
        this.productIdInput.value = '';
        this.hidePreview();
    }

    openModalForRegister() {
        this.mode = 'register';
        this.clearForm();
        this.modalTitle.textContent = 'Register Product';
        this.modalSubmit.textContent = 'Register Product';
        this.openModal();
    }

    openModalForEdit(product) {
        this.mode = 'edit';
        document.getElementById('product-name').value = product.product_name;
        document.getElementById('product-price').value = product.price;
        document.getElementById('product-quantity').value = product.quantity;
        this.productIdInput.value = product.product_id;

        //show the current image until the admin picks a new one
        if (product.image_url) {
            this.showPreview(this.imageSrc(product.image_url));
        } else {
            this.hidePreview();
        }

        this.modalTitle.textContent = 'Edit Product';
        this.modalSubmit.textContent = 'Save Changes';
        this.openModal();
    }

    getFormData() {
        return {
            product_id: this.productIdInput.value,
            product_name: document.getElementById('product-name').value,
            price: document.getElementById('product-price').value,
            quantity: document.getElementById('product-quantity').value,
            image: this.imageInput?.files?.[0] || null,
        };
    }

    bindRegisterProduct(handler) {
        this.registerBtn.addEventListener('click', () => this.openModalForRegister());
        this.closeBtn.addEventListener('click', () => this.closeModal());
        this.modal.addEventListener('click', (event) => {
            if (event.target === this.modal) {
                this.closeModal();
            }
        });

        //live preview of the selected file
        this.imageInput?.addEventListener('change', () => {
            const file = this.imageInput.files?.[0];
            if (!file) {
                this.hidePreview();
                return;
            }
            this.revokePreview();
            this.previewObjectUrl = URL.createObjectURL(file);
            this.showPreview(this.previewObjectUrl);
        });

        this.form.addEventListener('submit', (event) => {
            event.preventDefault();
            this.clearError();
            handler(this.mode);
        });
    }

    bindDeleteProduct(handler) {
        this.list.addEventListener('click', (event) => {
            if (event.target.classList.contains('btn-delete')) {
                const productId = event.target.getAttribute('data-id');
                handler(productId);
            }
        });
    }

    bindChangeProduct(handler) {
        this.list.addEventListener('click', (event) => {
            if (event.target.classList.contains('btn-edit')) {
                const productCard = event.target.closest('.border');
                const product = {
                    product_id: productCard.dataset.id,
                    product_name: productCard.dataset.name,
                    price: productCard.dataset.price,
                    quantity: productCard.dataset.quantity,
                    image_url: productCard.dataset.imageUrl,
                };
                handler(product);
            }
        });
    }

    bindAddToCart(handler) {
        this.list.addEventListener('click', (event) => {
            const button = event.target.closest('.btn-add');
            if (!button || button.disabled) return;
            handler(Number(button.dataset.id));
        });
    }

    showNotice(message, type = 'success') {
        let toast = document.getElementById('shop-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'shop-toast';
            document.body.appendChild(toast);
        }

        toast.textContent = message;
        toast.className = `shop-toast ${type}`;
        //restart the animation when notices fire back to back
        void toast.offsetWidth;
        toast.classList.add('show');

        clearTimeout(this.toastTimer);
        this.toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
    }

    clearError() {
        const existingError = this.modalContent.querySelector('.error-message');
        if (existingError) {
            existingError.remove();
        }
    }

    showError(message) {
        this.clearError();
        const errorEl = document.createElement('p');
        errorEl.className = 'error-message';
        errorEl.textContent = message;
        this.form.insertBefore(errorEl, this.form.querySelector('button[type="submit"]'));
    }

    showSuccess() {
        this.clearForm();
        this.closeModal();
    }
}

export default ProductView;
