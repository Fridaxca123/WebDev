const cartModel = require('../model/cartModel');

const emptyCart = { cart_id: null, items: [], item_count: 0, total: 0 };

const getCart = async (req, res) => {
    try {
        // The user id comes from the JWT set by the authenticate middleware.
        await cartModel.getOrCreateCart(req.user.id);
        const cart = await cartModel.getCart(req.user.id);
        return res.status(200).json(cart || emptyCart);
    } catch (error) {
        console.error('getCart error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

const addItem = async (req, res) => {
    try {
        const { product_id, quantity } = req.body;
        const productId = Number(product_id);
        // Quantity defaults to 1 when the client only sends the product.
        const parsedQuantity = quantity === undefined ? 1 : Number(quantity);

        if (!Number.isInteger(productId) || productId <= 0) {
            return res.status(400).json({ error: 'Invalid product ID' });
        }
        if (!Number.isInteger(parsedQuantity) || parsedQuantity <= 0) {
            return res.status(400).json({ error: 'Quantity must be a positive integer' });
        }

        const result = await cartModel.addToCart(req.user.id, productId, parsedQuantity);

        if (result?.error === 'product_not_found') {
            return res.status(404).json({ error: 'Product not found' });
        }
        if (result?.error === 'insufficient_stock') {
            return res.status(400).json({
                error: 'Not enough stock available',
                available: result.available,
                inCart: result.inCart,
            });
        }

        return res.status(200).json(result);
    } catch (error) {
        console.error('addItem error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

const updateItem = async (req, res) => {
    try {
        const productId = Number(req.params.productId);
        const parsedQuantity = Number(req.body.quantity);

        if (!Number.isInteger(productId) || productId <= 0) {
            return res.status(400).json({ error: 'Invalid product ID' });
        }
        if (!Number.isInteger(parsedQuantity) || parsedQuantity <= 0) {
            return res.status(400).json({ error: 'Quantity must be a positive integer' });
        }

        const result = await cartModel.updateCartItem(req.user.id, productId, parsedQuantity);

        if (result?.error === 'product_not_found') {
            return res.status(404).json({ error: 'Product not found' });
        }
        if (result?.error === 'item_not_found') {
            return res.status(404).json({ error: 'Product is not in the cart' });
        }
        if (result?.error === 'insufficient_stock') {
            return res.status(400).json({
                error: 'Not enough stock available',
                available: result.available,
            });
        }

        return res.status(200).json(result);
    } catch (error) {
        console.error('updateItem error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

const removeItem = async (req, res) => {
    try {
        const productId = Number(req.params.productId);

        if (!Number.isInteger(productId) || productId <= 0) {
            return res.status(400).json({ error: 'Invalid product ID' });
        }

        const result = await cartModel.removeCartItem(req.user.id, productId);

        if (result?.error === 'item_not_found') {
            return res.status(404).json({ error: 'Product is not in the cart' });
        }

        return res.status(200).json(result);
    } catch (error) {
        console.error('removeItem error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

const clearCart = async (req, res) => {
    try {
        const cart = await cartModel.clearCart(req.user.id);
        return res.status(200).json(cart);
    } catch (error) {
        console.error('clearCart error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

const deleteCart = async (req, res) => {
    try {
        const cart = await cartModel.deleteCart(req.user.id);
        if (!cart) {
            return res.status(404).json({ error: 'Cart not found' });
        }
        return res.status(200).json({ message: 'Cart deleted successfully', cart });
    } catch (error) {
        console.error('deleteCart error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

module.exports = { getCart, addItem, updateItem, removeItem, clearCart, deleteCart };
