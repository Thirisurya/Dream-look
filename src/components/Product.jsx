import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaStar, FaShoppingCart, FaHeart, FaEye } from 'react-icons/fa';
import { useDispatch } from 'react-redux';
import { addToCart } from '../slices/cartSlice';
import { toast } from 'react-toastify';

const Product = ({ product }) => {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const addToCartHandler = () => {
        dispatch(addToCart({ ...product, qty: 1 }));
        toast.success(`${product.name} added to cart!`);
    };

    const addToWishlistHandler = () => {
        // We will fully implement wishlist dispatch soon
        toast.info(`${product.name} added to wishlist!`);
    };

    // Calculate simulated discount if not present in DB
    const isDiscounted = product.price > 1000;
    const oldPrice = isDiscounted ? (product.price * 1.2).toFixed(2) : null;

    return (
        <div className="group relative bg-white dark:bg-[#1e1e1e] rounded-sm transition-all duration-300 hover:shadow-xl flex flex-col h-full overflow-hidden">
            
            {/* Image Wrapper Component */}
            <div className="relative aspect-[3/4] overflow-hidden bg-gray-100 dark:bg-gray-800">
                {isDiscounted && (
                    <div className="absolute top-2 left-2 z-10 bg-red-600 text-white text-xs font-bold uppercase tracking-wide px-2 py-1">
                        Sale
                    </div>
                )}
                <Link to={`/product/${product._id}`} className="block w-full h-full">
                    <img 
                        src={product.image} 
                        alt={product.name} 
                        className="w-full h-full object-cover object-center transform transition-transform duration-700 group-hover:scale-105" 
                    />
                </Link>

                {/* Quick Actions overlay */}
                <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 translate-y-4 group-hover:translate-y-0">
                    <button 
                        onClick={addToWishlistHandler}
                        className="w-10 h-10 bg-white text-[#1C1C1C] rounded-full flex items-center justify-center hover:bg-[#C59D5F] hover:text-white shadow-lg transition-colors"
                        title="Add to Wishlist"
                    >
                        <FaHeart size={16} />
                    </button>
                    <button 
                        onClick={addToCartHandler}
                        disabled={product.countInStock === 0}
                        className="w-10 h-10 bg-white text-[#1C1C1C] rounded-full flex items-center justify-center hover:bg-[#1C1C1C] hover:text-white shadow-lg transition-colors disabled:opacity-50"
                        title="Add to Cart"
                    >
                        <FaShoppingCart size={16} />
                    </button>
                    <Link 
                        to={`/product/${product._id}`}
                        className="w-10 h-10 bg-white text-[#1C1C1C] rounded-full flex items-center justify-center hover:bg-gray-200 shadow-lg transition-colors"
                        title="Quick View"
                    >
                        <FaEye size={16} />
                    </Link>
                </div>
            </div>

            {/* Product Meta */}
            <div className="p-4 flex flex-col flex-grow">
                <Link to={`/product/${product._id}`}>
                    <h3 className="text-[#1C1C1C] dark:text-gray-100 font-serif text-lg leading-tight mb-1 group-hover:text-[#C59D5F] transition-colors line-clamp-2">
                        {product.name}
                    </h3>
                </Link>
                <div className="text-gray-500 dark:text-gray-400 text-sm mb-2">{product.brand}</div>
                
                <div className="mt-auto">
                    <div className="flex items-center gap-1 mb-2">
                        <div className="flex text-[#fbbf24]">
                            {[...Array(5)].map((_, i) => (
                                <FaStar key={i} size={12} className={i < Math.round(product.rating) ? "text-[#fbbf24]" : "text-gray-300 dark:text-gray-600"} />
                            ))}
                        </div>
                        <span className="text-xs text-gray-500 dark:text-gray-400 ml-1">({product.numReviews})</span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                        <span className="font-semibold text-lg text-[#1C1C1C] dark:text-white">
                            ₹{product.price}
                        </span>
                        {isDiscounted && (
                            <span className="text-sm text-gray-400 line-through">
                                ₹{oldPrice}
                            </span>
                        )}
                    </div>
                </div>
            </div>
            
        </div>
    );
};

export default Product;
