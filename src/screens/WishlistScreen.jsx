import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FaTrash, FaShoppingBag, FaHeart } from 'react-icons/fa';
import { removeFromWishlist } from '../slices/wishlistSlice';
import { addToCart } from '../slices/cartSlice';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';

const WishlistScreen = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const wishlist = useSelector((state) => state.wishlist);
    const wishlistItems = Array.isArray(wishlist?.wishlistItems) ? wishlist.wishlistItems : [];

    const removeFromWishlistHandler = (id) => {
        dispatch(removeFromWishlist(id));
        toast.success("Removed from wishlist");
    };

    const moveToCartHandler = (item) => {
        if (item.sizes && item.sizes.length > 0 && !item.size) {
            // Need a size but none was saved, navigate to product
            toast.info("Please select a size first");
            navigate(`/product/${item._id}`);
            return;
        }
        dispatch(addToCart({ ...item, qty: 1 }));
        dispatch(removeFromWishlist(item._id));
        toast.success("Moved to cart");
    };

    return (
        <div className="bg-white dark:bg-[#121212] min-h-screen pt-24 pb-20 transition-colors duration-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                
                <div className="mb-12 text-center">
                    <h1 className="text-4xl md:text-5xl font-serif text-[#1C1C1C] dark:text-white uppercase tracking-widest mb-4">Your Wishlist</h1>
                    <div className="w-16 h-0.5 bg-[#C59D5F] mx-auto mb-4"></div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 font-light tracking-wide">
                        {wishlistItems.length} {wishlistItems.length === 1 ? 'Item' : 'Items'} Saved
                    </p>
                </div>

                {wishlistItems.length === 0 ? (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex flex-col items-center justify-center py-20 text-center"
                    >
                        <div className="w-24 h-24 bg-gray-50 dark:bg-[#1e1e1e] rounded-full flex items-center justify-center mb-6">
                            <FaHeart className="text-gray-300 dark:text-gray-600 text-4xl" />
                        </div>
                        <h2 className="text-2xl font-serif text-[#1C1C1C] dark:text-white mb-4 uppercase tracking-widest">Nothing Saved Yet</h2>
                        <p className="text-gray-500 font-light mb-8 max-w-md mx-auto">Found something you love? Tap the heart icon on any item to build your personal wishlist.</p>
                        <Link to="/collection" className="bg-[#1C1C1C] dark:bg-white text-white dark:text-[#121212] px-8 py-4 uppercase tracking-widest text-sm font-semibold hover:bg-[#C59D5F] dark:hover:bg-[#C59D5F] dark:hover:text-white transition-colors">
                            Explore Collection
                        </Link>
                    </motion.div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
                        <AnimatePresence>
                            {wishlistItems.map((item, index) => (
                                <motion.div 
                                    key={item._id}
                                    layout
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    transition={{ duration: 0.4, delay: index * 0.05 }}
                                    className="group relative"
                                >
                                    <div className="relative aspect-[3/4] overflow-hidden bg-gray-100 dark:bg-gray-800 mb-4 rounded-sm">
                                        <Link to={`/product/${item._id}`}>
                                            <img 
                                                src={item.image} 
                                                alt={item.name} 
                                                className="w-full h-full object-cover mix-blend-multiply dark:mix-blend-normal group-hover:scale-105 transition-transform duration-700" 
                                            />
                                        </Link>
                                        
                                        {/* Quick Actions Overlay */}
                                        <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 transform translate-x-2 group-hover:translate-x-0">
                                            <button 
                                                onClick={() => removeFromWishlistHandler(item._id)}
                                                className="w-10 h-10 bg-white/90 dark:bg-[#1e1e1e]/90 backdrop-blur-sm rounded-full flex items-center justify-center text-gray-500 hover:text-red-500 hover:shadow-md transition-all z-10"
                                                title="Remove from wishlist"
                                            >
                                                <FaTrash size={14} />
                                            </button>
                                        </div>

                                        {/* Status Badge */}
                                        {item.countInStock === 0 && (
                                            <div className="absolute top-3 left-3 bg-red-500 text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1 z-10">
                                                Out of Stock
                                            </div>
                                        )}
                                        
                                        <button 
                                            disabled={item.countInStock === 0}
                                            onClick={() => moveToCartHandler(item)}
                                            className="absolute bottom-0 left-0 w-full bg-white/95 dark:bg-[#1A1A1A]/95 backdrop-blur-sm shadow-[0_-4px_10px_rgba(0,0,0,0.05)] text-[#1C1C1C] dark:text-white py-3 transform translate-y-full group-hover:translate-y-0 transition-transform duration-300 text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 hover:text-[#C59D5F] disabled:opacity-50 z-10"
                                        >
                                            <FaShoppingBag size={14} /> 
                                            {item.countInStock === 0 ? 'Unavailable' : 'Move to Cart'}
                                        </button>
                                    </div>
                                    
                                    <div className="text-center px-2">
                                        <div className="text-[10px] text-[#C59D5F] font-bold uppercase tracking-[0.2em] mb-1">{item.brand || 'Dream Look Original'}</div>
                                        <Link to={`/product/${item._id}`} className="text-[#1C1C1C] dark:text-gray-200 font-medium hover:text-[#C59D5F] dark:hover:text-[#C59D5F] transition-colors truncate block">
                                            {item.name}
                                        </Link>
                                        <div className="text-sm text-gray-900 dark:text-white font-semibold mt-1">₹{item.price}</div>
                                        {item.size && (
                                            <div className="text-xs text-gray-500 mt-1 font-light italic">Selected Size: {item.size}</div>
                                        )}
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                )}
            </div>
        </div>
    );
};

export default WishlistScreen;
