export const addDecimals = (num) => {
    return (Math.round(num * 100) / 100).toFixed(2);
};

export const updateCart = (state) => {
    // Calculate items price
    state.itemsPrice = addDecimals(
        state.cartItems.reduce((acc, item) => acc + item.price * item.qty, 0)
    );

    // Apply Coupon
    const discountVal = state.couponInfo ? (state.itemsPrice * (state.couponInfo.discountPercentage / 100)) : 0;
    state.discountPrice = addDecimals(discountVal);

    const afterDiscount = state.itemsPrice - state.discountPrice;

    // Calculate shipping price based on selected method
    let baseShippingPrice = 0;
    const shippingMethod = state.shippingAddress?.shippingMethod || 'Standard';

    if (shippingMethod === 'Same Day') {
        baseShippingPrice = 250;
    } else if (shippingMethod === 'Express') {
        baseShippingPrice = 100;
    } else {
        // Standard (free if > 599)
        baseShippingPrice = (afterDiscount > 599 || afterDiscount === 0) ? 0 : 40;
    }

    state.shippingPrice = addDecimals(baseShippingPrice);

    // Calculate tax price (15% tax)
    state.taxPrice = addDecimals(Number((0.15 * afterDiscount).toFixed(2)));

    // Points Redemption (1 point = ₹1)
    state.redeemedPointsPrice = addDecimals(state.redeemedPoints || 0);

    // Calculate total price
    const calculatedTotal =
        Number(afterDiscount) +
        Number(state.shippingPrice) +
        Number(state.taxPrice) -
        Number(state.redeemedPointsPrice);

    state.totalPrice = Math.max(0, calculatedTotal).toFixed(2);

    localStorage.setItem('cart', JSON.stringify(state));

    // Also save to user-specific key for isolation
    if (state.userId) {
        localStorage.setItem(`cart_${state.userId}`, JSON.stringify(state));
    }

    return state;
};
