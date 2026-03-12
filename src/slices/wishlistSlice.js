import { createSlice } from '@reduxjs/toolkit';

let localWishlist = [];
try {
    const parsed = JSON.parse(localStorage.getItem('wishlist'));
    if (Array.isArray(parsed)) {
        localWishlist = parsed;
    }
} catch (e) {
    // Ignore invalid JSON
}

const initialState = {
    wishlistItems: localWishlist,
};

const wishlistSlice = createSlice({
    name: 'wishlist',
    initialState,
    reducers: {
        addToWishlist: (state, action) => {
            const item = action.payload;
            const existItem = state.wishlistItems.find((x) => x._id === item._id);

            if (!existItem) {
                state.wishlistItems.push(item);
                localStorage.setItem('wishlist', JSON.stringify(state.wishlistItems));
            }
        },
        removeFromWishlist: (state, action) => {
            state.wishlistItems = state.wishlistItems.filter((x) => x._id !== action.payload);
            localStorage.setItem('wishlist', JSON.stringify(state.wishlistItems));
        },
        clearWishlist: (state) => {
            state.wishlistItems = [];
            localStorage.setItem('wishlist', JSON.stringify(state.wishlistItems));
        }
    },
});

export const { addToWishlist, removeFromWishlist, clearWishlist } = wishlistSlice.actions;

export default wishlistSlice.reducer;
