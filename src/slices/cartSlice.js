import { createSlice } from '@reduxjs/toolkit';
import { updateCart } from '../utils/cartUtils';

const getInitialCartState = () => {
    const emptyCart = { cartItems: [], shippingAddress: {}, paymentMethod: 'PayPal', userId: null };
    try {
        const userInfo = localStorage.getItem('userInfo') ? JSON.parse(localStorage.getItem('userInfo')) : null;
        if (!userInfo) return emptyCart;

        // Try to load user-specific cart first
        const userCart = localStorage.getItem(`cart_${userInfo._id}`);
        if (userCart) {
            const parsed = JSON.parse(userCart);
            parsed.userId = userInfo._id;
            return parsed;
        }

        // Fallback: load old generic cart ONLY if it belongs to this user
        const genericCart = localStorage.getItem('cart');
        if (genericCart) {
            const parsed = JSON.parse(genericCart);
            if (parsed.userId === userInfo._id) {
                return parsed;
            }
        }

        return { ...emptyCart, userId: userInfo._id };
    } catch {
        return emptyCart;
    }
};

const initialState = getInitialCartState();

const cartSlice = createSlice({
    name: 'cart',
    initialState,
    reducers: {
        addToCart: (state, action) => {
            const item = action.payload;
            // Generate a unique ID based on product ID and selected size
            const cartItemId = item.size ? `${item._id}-${item.size}` : item._id;
            const existItem = state.cartItems.find((x) => (x.size ? `${x._id}-${x.size}` : x._id) === cartItemId);

            if (existItem) {
                state.cartItems = state.cartItems.map((x) =>
                    (x.size ? `${x._id}-${x.size}` : x._id) === cartItemId ? item : x
                );
            } else {
                state.cartItems = [...state.cartItems, item];
            }

            return updateCart(state);
        },
        removeFromCart: (state, action) => {
            state.cartItems = state.cartItems.filter((x) => (x.size ? `${x._id}-${x.size}` : x._id) !== action.payload);
            return updateCart(state);
        },
        saveShippingAddress: (state, action) => {
            state.shippingAddress = action.payload;
            return updateCart(state);
        },
        savePaymentMethod: (state, action) => {
            state.paymentMethod = action.payload;
            return updateCart(state);
        },
        clearCartItems: (state, action) => {
            state.cartItems = [];
            state.couponInfo = null;
            state.redeemedPoints = 0;
            return updateCart(state);
        },
        applyCoupon: (state, action) => {
            state.couponInfo = action.payload; // { code: 'SAVE10', discountPercentage: 10 }
            return updateCart(state);
        },
        removeCoupon: (state, action) => {
            state.couponInfo = null;
            return updateCart(state);
        },
        toggleLoyaltyPoints: (state, action) => {
            // action.payload = points to redeem (Number)
            state.redeemedPoints = action.payload;
            return updateCart(state);
        },
        // Load cart for a specific user (called after login/register)
        setCartUser: (state, action) => {
            const userId = action.payload;
            state.userId = userId;

            // Try to load this user's saved cart
            try {
                const userCart = localStorage.getItem(`cart_${userId}`);
                if (userCart) {
                    const parsed = JSON.parse(userCart);
                    state.cartItems = parsed.cartItems || [];
                    state.shippingAddress = parsed.shippingAddress || {};
                    state.paymentMethod = parsed.paymentMethod || 'PayPal';
                    state.couponInfo = parsed.couponInfo || null;
                    state.redeemedPoints = parsed.redeemedPoints || 0;
                } else {
                    // New user or no saved cart — start fresh
                    state.cartItems = [];
                    state.shippingAddress = {};
                    state.paymentMethod = 'PayPal';
                    state.couponInfo = null;
                    state.redeemedPoints = 0;
                }
            } catch {
                state.cartItems = [];
                state.shippingAddress = {};
                state.paymentMethod = 'PayPal';
                state.couponInfo = null;
                state.redeemedPoints = 0;
            }

            return updateCart(state);
        },
    },
});

export const { addToCart, removeFromCart, saveShippingAddress, savePaymentMethod, clearCartItems, applyCoupon, removeCoupon, toggleLoyaltyPoints, setCartUser } = cartSlice.actions;

export default cartSlice.reducer;
