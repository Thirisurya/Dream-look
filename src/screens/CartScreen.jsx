import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FaTrash, FaHeart, FaLock, FaUndo, FaShieldAlt, FaArrowRight, FaShoppingBag } from 'react-icons/fa';
import { addToCart, removeFromCart, applyCoupon, removeCoupon } from '../slices/cartSlice';
import { addToWishlist } from '../slices/wishlistSlice';
import { useValidateCouponMutation } from '../slices/couponsApiSlice';
import { useGetTopProductsQuery } from '../slices/productsApiSlice';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';

const CartScreen = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const [couponCodeInput, setCouponCodeInput] = useState('');

    const cart = useSelector((state) => state.cart);
    const { userInfo } = useSelector((state) => state.auth);
    const { cartItems, itemsPrice, shippingPrice, taxPrice, totalPrice, discountPrice, couponInfo } = cart;

    const [validateCoupon, { isLoading: loadingCoupon }] = useValidateCouponMutation();
    const { data: recommendedProducts } = useGetTopProductsQuery();

    const displayCartItems = userInfo ? cartItems : [];

    // Calculate generic future delivery date
    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + 4);

    const addToCartHandler = (product, qty) => {
        dispatch(addToCart({ ...product, qty }));
    };

    const removeFromCartHandler = (id) => {
        dispatch(removeFromCart(id));
        toast.success('Item removed from cart');
    };

    const moveToWishlistHandler = (item) => {
        const cartItemId = item.size ? `${item._id}-${item.size}` : item._id;
        dispatch(addToWishlist(item));
        dispatch(removeFromCart(cartItemId));
        toast.success('Moved to Wishlist');
    };

    const checkoutHandler = () => {
        // Check if any item requires a size but doesn't have one
        const itemsMissingSize = displayCartItems.filter(
            (item) => item.sizes && item.sizes.length > 0 && !item.size
        );
        if (itemsMissingSize.length > 0) {
            toast.error('Please select a size for all items before checkout');
            return;
        }
        navigate('/login?redirect=/shipping');
    };

    const hasMissingSizes = displayCartItems.some(
        (item) => item.sizes && item.sizes.length > 0 && !item.size
    );

    const handleSizeSelect = (item, size) => {
        // Remove the old item (without size) and add with the new size
        const oldId = item.size ? `${item._id}-${item.size}` : item._id;
        dispatch(removeFromCart(oldId));
        dispatch(addToCart({ ...item, size, qty: item.qty }));
        toast.success(`Size ${size} selected`);
    };

    const handleApplyCoupon = async () => {
        if (!couponCodeInput.trim()) return;
        try {
            const res = await validateCoupon({ code: couponCodeInput }).unwrap();
            dispatch(applyCoupon(res));
            toast.success(`Coupon ${res.code} applied! Saved ${res.discountPercentage}%`);
            setCouponCodeInput('');
        } catch (err) {
            toast.error(err?.data?.message || err.error || 'Invalid Coupon');
        }
    };

    const handleRemoveCoupon = () => {
        dispatch(removeCoupon());
        toast.success('Coupon removed');
    };

    if (displayCartItems.length === 0) {
        return (
            <div className="bg-white dark:bg-[#121212] min-h-[70vh] flex flex-col items-center justify-center py-20 px-4 transition-colors duration-300">
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="text-center"
                >
                    <div className="w-24 h-24 bg-gray-100 dark:bg-[#1e1e1e] rounded-full flex items-center justify-center mx-auto mb-6">
                        <FaShoppingBag className="text-[#C59D5F] text-3xl" />
                    </div>
                    <h2 className="text-3xl font-serif text-[#1C1C1C] dark:text-white mb-4 uppercase tracking-widest">Your Cart is Empty</h2>
                    <p className="text-gray-500 font-light mb-8 max-w-md mx-auto">Explore our latest collections and find something exceptional to add to your wardrobe.</p>
                    <Link to="/collection">
                        <motion.button 
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="bg-[#1C1C1C] dark:bg-white text-white dark:text-[#121212] px-8 py-4 uppercase tracking-widest text-sm font-semibold transition-colors hover:bg-[#C59D5F] dark:hover:bg-[#C59D5F] dark:hover:text-white"
                        >
                            Discover Collection
                        </motion.button>
                    </Link>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="bg-white dark:bg-[#121212] min-h-screen pt-24 pb-20 transition-colors duration-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                
                <div className="mb-10 text-center">
                    <h1 className="text-4xl font-serif text-[#1C1C1C] dark:text-white uppercase tracking-widest mb-2">Shopping Bag</h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400 font-light tracking-wide">
                        {displayCartItems.reduce((acc, item) => acc + item.qty, 0)} Items
                    </p>
                </div>

                <div className="flex flex-col lg:flex-row gap-12">
                    
                    {/* Left: Cart Items LIST */}
                    <div className="w-full lg:w-2/3">
                        <div className="hidden border-b border-gray-200 dark:border-gray-800 pb-4 mb-6 md:grid grid-cols-12 gap-4 text-xs uppercase tracking-wider text-gray-400">
                            <div className="col-span-6">Product</div>
                            <div className="col-span-3 text-center">Quantity</div>
                            <div className="col-span-3 text-right">Total</div>
                        </div>

                        <AnimatePresence>
                            {displayCartItems.map((item) => {
                                const uniqueId = item.size ? `${item._id}-${item.size}` : item._id;
                                return (
                                    <motion.div 
                                        key={uniqueId}
                                        layout
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, x: -50 }}
                                        className="flex flex-col md:grid md:grid-cols-12 gap-6 items-center border-b border-gray-100 dark:border-gray-800 py-8 relative"
                                    >
                                        {/* Product Info */}
                                        <div className="w-full md:col-span-6 flex gap-6">
                                            <Link to={`/product/${item._id}`} className="w-24 h-32 md:w-32 md:h-40 flex-shrink-0 bg-gray-50 dark:bg-gray-800 relative group overflow-hidden">
                                                <img src={item.image} alt={item.name} className="w-full h-full object-cover mix-blend-multiply dark:mix-blend-normal group-hover:scale-105 transition-transform duration-500" />
                                            </Link>
                                            <div className="flex flex-col justify-center flex-1">
                                                <div className="text-xs text-[#C59D5F] font-semibold uppercase tracking-widest mb-1">{item.brand}</div>
                                                <Link to={`/product/${item._id}`} className="text-[#1C1C1C] dark:text-white font-medium hover:text-[#C59D5F] dark:hover:text-[#C59D5F] transition-colors mb-2 line-clamp-2">
                                                    {item.name}
                                                </Link>
                                                
                                                {item.size && (
                                                    <div className="text-sm text-gray-500 mb-2">Size: <span className="font-medium text-[#1C1C1C] dark:text-gray-300">{item.size}</span></div>
                                                )}
                                                
                                                {/* Size Warning & Selector */}
                                                {item.sizes && item.sizes.length > 0 && !item.size && (
                                                    <div className="mb-2">
                                                        <div className="text-xs text-red-500 font-semibold uppercase tracking-wider mb-2 flex items-center gap-1">
                                                            ⚠ Size Required
                                                        </div>
                                                        <div className="flex flex-wrap gap-2">
                                                            {item.sizes.map((s) => (
                                                                <button
                                                                    key={s}
                                                                    onClick={() => handleSizeSelect(item, s)}
                                                                    className="min-w-[36px] h-9 px-2 border border-gray-300 dark:border-gray-600 text-xs font-semibold uppercase tracking-wider text-gray-700 dark:text-gray-300 hover:border-[#C59D5F] hover:text-[#C59D5F] transition-colors"
                                                                >
                                                                    {s}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                                
                                                <div className="md:hidden text-lg font-semibold text-[#1C1C1C] dark:text-white mt-1">
                                                    ₹{item.price * item.qty}
                                                </div>

                                                <div className="flex gap-4 mt-auto pt-4 md:pt-0">
                                                    <button onClick={() => moveToWishlistHandler(item)} className="text-gray-400 hover:text-red-500 transition-colors flex items-center gap-1 text-xs uppercase tracking-wider">
                                                        <FaHeart size={12} /> Wishlist
                                                    </button>
                                                    <button onClick={() => removeFromCartHandler(uniqueId)} className="text-gray-400 hover:text-[#1C1C1C] dark:hover:text-white transition-colors flex items-center gap-1 text-xs uppercase tracking-wider">
                                                        <FaTrash size={12} /> Remove
                                                    </button>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Quantity Stepper */}
                                        <div className="w-full md:col-span-3 flex md:justify-center items-center">
                                            <div className="flex items-center border border-gray-300 dark:border-gray-700 h-10 w-fit">
                                                <button
                                                    onClick={() => addToCartHandler(item, item.qty - 1)}
                                                    className="px-3 text-gray-500 hover:text-[#1C1C1C] dark:hover:text-white transition-colors h-full"
                                                    disabled={item.qty <= 1}
                                                >
                                                    -
                                                </button>
                                                <div className="w-8 text-center font-medium text-sm text-[#1C1C1C] dark:text-white">{item.qty}</div>
                                                <button
                                                    onClick={() => addToCartHandler(item, item.qty + 1)}
                                                    className="px-3 text-gray-500 hover:text-[#1C1C1C] dark:hover:text-white transition-colors h-full"
                                                    disabled={item.qty >= item.countInStock}
                                                >
                                                    +
                                                </button>
                                            </div>
                                        </div>

                                        {/* Total Price */}
                                        <div className="hidden md:flex md:col-span-3 justify-end items-center text-lg font-semibold text-[#1C1C1C] dark:text-white">
                                            ₹{item.price * item.qty}
                                        </div>
                                        
                                        {/* Stock indicator placed absolutely for cleaner look on large screens, normally under product */}
                                        {item.countInStock <= 5 && item.countInStock > 0 && (
                                            <span className="absolute bottom-2 right-2 md:bottom-auto md:right-0 md:top-2 text-xs text-red-500 font-medium bg-red-50 px-2 py-1">
                                                Only {item.countInStock} left
                                            </span>
                                        )}
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                    </div>

                    {/* Right: Order Summary (Sticky) */}
                    <div className="w-full lg:w-1/3">
                        <div className="sticky top-28 space-y-8">
                            
                            {/* Promo Code Box */}
                            <div className="bg-[#F8F9FA] dark:bg-[#1e1e1e] p-6 text-sm">
                                <h3 className="uppercase tracking-widest text-[#1C1C1C] dark:text-white font-semibold mb-4">Promo Code</h3>
                                {couponInfo ? (
                                    <div className="flex justify-between items-center bg-green-50 dark:bg-green-900/20 px-4 py-3 border border-green-200 dark:border-green-800">
                                        <div className="text-green-700 dark:text-green-400 font-semibold">{couponInfo.code} Applied</div>
                                        <button onClick={handleRemoveCoupon} className="text-xs text-red-500 hover:underline uppercase tracking-widest">Remove</button>
                                    </div>
                                ) : (
                                    <div className="flex">
                                        <input
                                            type="text"
                                            placeholder="Enter code"
                                            className="flex-1 bg-transparent border border-gray-300 dark:border-gray-700 px-4 py-3 focus:outline-none focus:border-[#C59D5F] dark:text-white uppercase placeholder:normal-case"
                                            value={couponCodeInput}
                                            onChange={(e) => setCouponCodeInput(e.target.value.toUpperCase())}
                                        />
                                        <button 
                                            onClick={handleApplyCoupon} 
                                            disabled={!couponCodeInput || loadingCoupon}
                                            className="bg-[#1C1C1C] dark:bg-white text-white dark:text-[#1C1C1C] px-6 uppercase tracking-widest text-xs font-semibold hover:bg-[#C59D5F] dark:hover:bg-[#C59D5F] dark:hover:text-white transition-colors disabled:opacity-50"
                                        >
                                            Apply
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Summary Box */}
                            <div className="bg-[#F8F9FA] dark:bg-[#1e1e1e] p-6 lg:p-8">
                                <h3 className="text-lg font-serif text-[#1C1C1C] dark:text-white uppercase tracking-widest mb-6 border-b border-gray-200 dark:border-gray-800 pb-4">Order Summary</h3>
                                
                                <div className="space-y-4 text-sm font-light text-gray-600 dark:text-gray-300">
                                    <div className="flex justify-between">
                                        <span>Subtotal</span>
                                        <span className="font-medium text-[#1C1C1C] dark:text-white">₹{itemsPrice}</span>
                                    </div>
                                    
                                    {Number(discountPrice) > 0 && (
                                        <div className="flex justify-between text-[#C59D5F]">
                                            <span>Discount ({couponInfo?.discountPercentage}%)</span>
                                            <span>- ₹{discountPrice}</span>
                                        </div>
                                    )}
                                    
                                    <div className="flex justify-between">
                                        <span>Estimated Tax</span>
                                        <span className="font-medium text-[#1C1C1C] dark:text-white">₹{taxPrice}</span>
                                    </div>
                                    
                                    <div className="flex justify-between">
                                        <span>Shipping</span>
                                        <span className="font-medium text-[#1C1C1C] dark:text-white">{Number(shippingPrice) === 0 ? 'Complimentary' : `₹${shippingPrice}`}</span>
                                    </div>
                                </div>

                                <div className="border-t border-gray-200 dark:border-gray-800 mt-6 pt-6">
                                    <div className="flex justify-between items-end mb-8">
                                        <span className="text-[#1C1C1C] dark:text-white font-semibold uppercase tracking-widest text-sm">Total</span>
                                        <div className="text-right">
                                            <span className="text-2xl font-semibold text-[#1C1C1C] dark:text-white">₹{totalPrice}</span>
                                            <div className="text-xs text-gray-400 mt-1">Tax Included</div>
                                        </div>
                                    </div>

                                    {hasMissingSizes && (
                                        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 px-4 py-3 mb-4 text-xs text-red-600 dark:text-red-400 font-medium uppercase tracking-wider">
                                            ⚠ Please select sizes for all items
                                        </div>
                                    )}

                                    <motion.button
                                        whileHover={!hasMissingSizes ? { scale: 1.02, backgroundColor: '#C59D5F', color: 'white' } : {}}
                                        whileTap={!hasMissingSizes ? { scale: 0.98 } : {}}
                                        onClick={checkoutHandler}
                                        disabled={hasMissingSizes}
                                        className={`w-full py-4 flex items-center justify-center gap-3 uppercase tracking-widest text-sm font-semibold transition-colors group ${
                                            hasMissingSizes
                                                ? 'bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                                                : 'bg-[#1C1C1C] dark:bg-white text-white dark:text-[#121212]'
                                        }`}
                                    >
                                        <FaLock size={12} className="opacity-70 group-hover:opacity-100" /> 
                                        <span>Proceed to Checkout</span>
                                        <FaArrowRight size={12} className="opacity-0 group-hover:opacity-100 transition-opacity -ml-2 group-hover:ml-0" />
                                    </motion.button>
                                </div>
                            </div>
                            
                            {/* Accordion / Info blocks */}
                            <div className="space-y-4 px-2">
                                <div className="flex items-center gap-3 text-sm text-gray-500">
                                    <FaShieldAlt className="text-[#C59D5F]" size={16} />
                                    <span>Secure Encrypted Checkout</span>
                                </div>
                                <div className="flex items-center gap-3 text-sm text-gray-500">
                                    <FaUndo className="text-[#C59D5F]" size={16} />
                                    <span>30-Day Complimentary Returns</span>
                                </div>
                            </div>

                        </div>
                    </div>
                </div>

                {/* You Might Also Like */}
                {recommendedProducts && recommendedProducts.length > 0 && (
                     <div className="mt-32 pt-16 border-t border-gray-200 dark:border-gray-800">
                        <div className="text-center mb-10">
                            <h2 className="text-2xl font-serif text-[#1C1C1C] dark:text-white uppercase tracking-widest mb-2">You Might Also Like</h2>
                            <div className="w-16 h-0.5 bg-[#C59D5F] mx-auto"></div>
                        </div>
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                            {recommendedProducts.slice(0, 4).map(product => (
                                <Link to={`/product/${product._id}`} key={product._id} className="group block text-center">
                                    <div className="aspect-[3/4] overflow-hidden bg-gray-50 dark:bg-gray-800 mb-4">
                                        <img src={product.image} alt={product.name} className="w-full h-full object-cover mix-blend-multiply dark:mix-blend-normal group-hover:scale-105 transition-transform duration-700" />
                                    </div>
                                    <h3 className="text-sm font-medium text-[#1C1C1C] dark:text-gray-200 group-hover:text-[#C59D5F] transition-colors truncate px-2">{product.name}</h3>
                                    <div className="text-[#1C1C1C] dark:text-white font-semibold mt-1 text-sm">₹{product.price}</div>
                                </Link>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CartScreen;
