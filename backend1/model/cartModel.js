const { run, get, all } = require('../config/db.js');

// Create the user's cart if it doesn't exist yet, then return it.
const getOrCreateCart = async (user_id) => {
    await run('INSERT OR IGNORE INTO cart (user_id) VALUES (?)', [user_id]);
    return get('SELECT * FROM cart WHERE user_id = ?', [user_id]);
};

const getCart = async (user_id) => {
    const cart = await get('SELECT * FROM cart WHERE user_id = ?', [user_id]);
    if (!cart) return null;

    const items = await all(
        `SELECT ci.cart_item_id, ci.product_id, p.product_name, p.price,
            p.image_url, p.quantity AS stock, ci.quantity,
            (p.price * ci.quantity) AS subtotal
       FROM cart_items ci
       JOIN products p ON p.product_id = ci.product_id
      WHERE ci.cart_id = ?
      ORDER BY ci.cart_item_id`,
        [cart.cart_id]
    );

    return {
        cart_id: cart.cart_id,
        items,
        item_count: items.length,
        total: items.reduce((sum, item) => sum + item.subtotal, 0),
    };
};

const addToCart = async (user_id, product_id, quantity) => {
    const product = await get(
        'SELECT product_id, quantity FROM products WHERE product_id = ?',
        [product_id]
    );
    if (!product) return { error: 'product_not_found' };

    const cart = await getOrCreateCart(user_id);
    const existing = await get(
        'SELECT cart_item_id, quantity FROM cart_items WHERE cart_id = ? AND product_id = ?',
        [cart.cart_id, product_id]
    );

    const newQuantity = (existing?.quantity || 0) + quantity;
    if (newQuantity > product.quantity) {
        return {
            error: 'insufficient_stock',
            available: product.quantity,
            inCart: existing?.quantity || 0,
        };
    }

    if (existing) {
        await run('UPDATE cart_items SET quantity = ? WHERE cart_item_id = ?',
            [newQuantity, existing.cart_item_id]);
    } else {
        await run('INSERT INTO cart_items (cart_id, product_id, quantity) VALUES (?, ?, ?)',
            [cart.cart_id, product_id, quantity]);
    }

    return getCart(user_id);
};

// Set the quantity of a product that is already in the cart.
const updateCartItem = async (user_id, product_id, quantity) => {
    const cart = await get('SELECT cart_id FROM cart WHERE user_id = ?', [user_id]);
    if (!cart) return { error: 'item_not_found' };

    const product = await get(
        'SELECT product_id, quantity FROM products WHERE product_id = ?',
        [product_id]
    );
    if (!product) return { error: 'product_not_found' };
    if (quantity > product.quantity) {
        return { error: 'insufficient_stock', available: product.quantity };
    }

    const result = await run(
        'UPDATE cart_items SET quantity = ? WHERE cart_id = ? AND product_id = ?',
        [quantity, cart.cart_id, product_id]
    );
    if (result.changes === 0) return { error: 'item_not_found' };

    return getCart(user_id);
};

const removeCartItem = async (user_id, product_id) => {
    const cart = await get('SELECT cart_id FROM cart WHERE user_id = ?', [user_id]);
    if (!cart) return { error: 'item_not_found' };

    const result = await run(
        'DELETE FROM cart_items WHERE cart_id = ? AND product_id = ?',
        [cart.cart_id, product_id]
    );
    if (result.changes === 0) return { error: 'item_not_found' };

    return getCart(user_id);
};

// Remove every product from the cart but keep the cart itself.
const clearCart = async (user_id) => {
    const cart = await getOrCreateCart(user_id);
    await run('DELETE FROM cart_items WHERE cart_id = ?', [cart.cart_id]);
    return getCart(user_id);
};

// Delete the cart entirely (cart_items are removed by ON DELETE CASCADE).
const deleteCart = async (user_id) => {
    const cart = await get('SELECT * FROM cart WHERE user_id = ?', [user_id]);
    if (!cart) return null;
    await run('DELETE FROM cart WHERE cart_id = ?', [cart.cart_id]);
    return cart;
};

module.exports = {
    getOrCreateCart,
    getCart,
    addToCart,
    updateCartItem,
    removeCartItem,
    clearCart,
    deleteCart,
};
