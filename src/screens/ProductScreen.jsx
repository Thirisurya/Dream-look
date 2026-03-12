import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FaStar, FaHeart, FaShoppingBag, FaCheckCircle, FaTruck, FaShieldAlt } from 'react-icons/fa';
import { useGetProductDetailsQuery, useCreateReviewMutation, useGetProductsQuery } from '../slices/productsApiSlice';
import { useCheckProductPurchaseQuery } from '../slices/ordersApiSlice';
import { addToCart } from '../slices/cartSlice';
import { addToWishlist, removeFromWishlist } from '../slices/wishlistSlice';
import ProductItem from '../components/Product';
import ProductGallery from '../components/ProductGallery';
import Meta from '../components/Meta';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';

const ProductScreen = () => {
    const { id: productId } = useParams();
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const [qty, setQty] = useState(1);
    const [selectedSize, setSelectedSize] = useState('');
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');

    const { data: product, isLoading, error, refetch } = useGetProductDetailsQuery(productId);
    const { userInfo } = useSelector((state) => state.auth);
    const { cartItems } = useSelector((state) => state.cart);
    const wishlistState = useSelector((state) => state.wishlist);
    const wishlistItems = Array.isArray(wishlistState?.wishlistItems) ? wishlistState.wishlistItems : [];

    const isProductInWishlist = wishlistItems.some((item) => item._id === productId);
    const cartItemId = selectedSize ? `${productId}-${selectedSize}` : productId;
    const isProductInCart = cartItems ? cartItems.some((x) => (x.size ? `${x._id}-${x.size}` : x._id) === cartItemId) : false;

    const [createReview, { isLoading: loadingProductReview }] = useCreateReviewMutation();

    const addToCartHandler = () => {
        if (!userInfo) {
            navigate(`/login?redirect=/cart`);
            return;
        }
        if (product.sizes && product.sizes.length > 0 && !selectedSize) {
            toast.error('Please select a size');
            return;
        }
        dispatch(addToCart({ ...product, qty, size: selectedSize }));
        toast.success(`${product.name} Added to Cart`);
    };

    const buyNowHandler = () => {
        if (!userInfo) {
            navigate(`/login?redirect=/shipping`);
            return;
        }
        if (product.sizes && product.sizes.length > 0 && !selectedSize) {
            toast.error('Please select a size');
            return;
        }
        dispatch(addToCart({ ...product, qty, size: selectedSize }));
        navigate('/shipping');
    };

    const toggleWishlistHandler = () => {
        if (!userInfo) {
            navigate('/login?redirect=/');
            return;
        }

        if (isProductInWishlist) {
            dispatch(removeFromWishlist(productId));
            toast.success('Removed from Wishlist');
        } else {
            if (product.sizes && product.sizes.length > 0 && !selectedSize) {
                toast.error('Please select a size first');
                return;
            }
            dispatch(addToWishlist({ ...product, size: selectedSize }));
            toast.success('Added to Wishlist');
        }
    };

    const submitHandler = async (e) => {
        e.preventDefault();
        try {
            await createReview({
                productId,
                rating,
                comment,
            }).unwrap();
            refetch();
            toast.success('Review submitted successfully');
            setRating(0);
            setComment('');
        } catch (err) {
            toast.error(err?.data?.message || err.error);
        }
    };

    if (isLoading) return (
        <div className="min-h-screen pt-32 px-4 max-w-7xl mx-auto flex flex-col md:flex-row gap-8">
            <div className="md:w-1/2 xs:h-96 skeleton"></div>
            <div className="md:w-1/2 space-y-4">
                <div className="h-8 skeleton w-3/4"></div>
                <div className="h-4 skeleton w-1/4"></div>
                <div className="h-16 skeleton w-full mt-8"></div>
            </div>
        </div>
    );
    if (error) return <div className="text-center text-red-500 py-32">{error?.data?.message || error.error}</div>;

    const isDiscounted = product.price > 1000; // Simulated logic similar to Product.jsx
    const oldPrice = isDiscounted ? (product.price * 1.2).toFixed(2) : null;
    const discountAmount = isDiscounted ? '20%' : null;

    return (
        <div className="bg-white dark:bg-[#121212] min-h-screen pt-24 pb-20 transition-colors duration-300">
            <Meta title={product.name} />
            
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Breadcrumb */}
                <nav className="flex text-sm text-gray-500 mb-8 space-x-2">
                    <Link to="/" className="hover:text-[#C59D5F] transition-colors">Home</Link>
                    <span>/</span>
                    <Link to="/collection" className="hover:text-[#C59D5F] transition-colors">Collection</Link>
                    <span>/</span>
                    <span className="text-[#1C1C1C] dark:text-gray-300 font-medium truncate">{product.name}</span>
                </nav>

                <div className="flex flex-col lg:flex-row gap-12 lg:gap-16">
                    {/* Left: Gallery */}
                    <div className="w-full lg:w-[55%]">
                        <ProductGallery images={product.images && product.images.length > 0 ? product.images : [product.image]} name={product.name} />
                    </div>

                    {/* Right: Product Info */}
                    <div className="w-full lg:w-[45%] flex flex-col">
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
                            <div className="uppercase tracking-widest text-[#C59D5F] text-xs font-bold mb-2">
                                {product.brand} | {product.category}
                            </div>
                            <h1 className="text-3xl md:text-4xl font-serif text-[#1C1C1C] dark:text-white mb-4 leading-tight">
                                {product.name}
                            </h1>
                            
                            <div className="flex items-center gap-4 mb-6">
                                <div className="flex items-center gap-1">
                                    <span className="font-semibold text-[#1C1C1C] dark:text-gray-200">{product.rating}</span>
                                    <div className="flex text-[#fbbf24]">
                                        <FaStar size={14} />
                                    </div>
                                    <span className="text-gray-500 text-sm ml-1 underline cursor-pointer hover:text-[#C59D5F]">({product.numReviews} Reviews)</span>
                                </div>
                            </div>

                            <div className="flex items-end gap-3 mb-6 pb-6 border-b border-gray-200 dark:border-gray-800">
                                <span className="text-2xl md:text-3xl font-semibold text-[#1C1C1C] dark:text-white">₹{product.price}</span>
                                {isDiscounted && (
                                    <>
                                        <span className="text-lg text-gray-400 line-through tracking-wide pb-0.5">₹{oldPrice}</span>
                                        <span className="text-red-500 font-semibold text-sm pb-1 uppercase tracking-wider">{discountAmount} OFF</span>
                                    </>
                                )}
                            </div>

                            <p className="text-gray-600 dark:text-gray-300 mb-8 leading-relaxed font-light">
                                {product.description}
                            </p>

                            {/* Color Selector (dummy visual) */}
                            {product.color && (
                                <div className="mb-6">
                                    <h3 className="text-sm uppercase tracking-wider text-[#1C1C1C] dark:text-gray-400 mb-3 font-semibold">Color: <span className="font-normal">{product.color}</span></h3>
                                </div>
                            )}

                            {/* Size Selector */}
                            {product.sizes && product.sizes.length > 0 && (
                                <div className="mb-8">
                                    <div className="flex justify-between items-center mb-3">
                                        <h3 className="text-sm uppercase tracking-wider text-[#1C1C1C] dark:text-gray-400 font-semibold">Select Size</h3>
                                        <button className="text-xs text-gray-500 underline hover:text-[#C59D5F]">Size Guide</button>
                                    </div>
                                    <div className="flex flex-wrap gap-3">
                                        {product.sizes.map((size) => (
                                            <button
                                                key={size}
                                                onClick={() => setSelectedSize(size)}
                                                className={`min-w-[3rem] px-4 py-3 border transition-all duration-200 text-sm font-medium ${
                                                    selectedSize === size 
                                                    ? 'border-[#1C1C1C] bg-[#1C1C1C] text-white dark:border-white dark:bg-white dark:text-[#121212]' 
                                                    : 'border-gray-300 dark:border-gray-700 text-[#1C1C1C] dark:text-gray-300 hover:border-[#1C1C1C] dark:hover:border-white'
                                                }`}
                                            >
                                                {size}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Quantity and Actions */}
                            <div className="mb-10 space-y-4">
                                <div className="flex items-center justify-between text-sm mb-2">
                                    <span className={product.countInStock > 0 ? "text-green-600 dark:text-green-400 font-medium" : "text-red-500 font-medium"}>
                                        {product.countInStock > 0 ? '✓ In Stock' : '✗ Out Of Stock'}
                                    </span>
                                </div>

                                {product.countInStock > 0 && (
                                    <div className="flex items-center gap-4">
                                        <div className="flex items-center border border-gray-300 dark:border-gray-700 h-12">
                                            <button
                                                onClick={() => setQty(qty > 1 ? qty - 1 : 1)}
                                                className="px-4 text-gray-500 hover:text-[#1C1C1C] dark:hover:text-white transition-colors h-full"
                                                disabled={qty <= 1}
                                            >
                                                -
                                            </button>
                                            <div className="w-10 text-center font-medium text-[#1C1C1C] dark:text-white">{qty}</div>
                                            <button
                                                onClick={() => setQty(qty < product.countInStock ? qty + 1 : product.countInStock)}
                                                className="px-4 text-gray-500 hover:text-[#1C1C1C] dark:hover:text-white transition-colors h-full"
                                                disabled={qty >= product.countInStock}
                                            >
                                                +
                                            </button>
                                        </div>
                                        
                                        {isProductInCart ? (
                                            <button
                                                onClick={() => navigate('/cart')}
                                                className="flex-1 bg-green-600 text-white font-semibold h-12 flex items-center justify-center gap-2 hover:bg-green-700 transition-colors uppercase tracking-widest text-sm"
                                            >
                                                <FaShoppingBag /> Go to Cart
                                            </button>
                                        ) : (
                                            <button
                                                disabled={product.countInStock === 0}
                                                onClick={addToCartHandler}
                                                className="flex-1 bg-[#1C1C1C] dark:bg-white text-white dark:text-[#121212] font-semibold h-12 flex items-center justify-center gap-2 hover:bg-[#C59D5F] dark:hover:bg-[#C59D5F] dark:hover:text-white transition-colors uppercase tracking-widest text-sm disabled:opacity-50"
                                            >
                                                <FaShoppingBag /> Add To Cart
                                            </button>
                                        )}
                                    </div>
                                )}

                                <div className="flex gap-4">
                                    {product.countInStock > 0 && (
                                        <button
                                            disabled={product.countInStock === 0}
                                            onClick={buyNowHandler}
                                            className="flex-1 bg-transparent border border-[#1C1C1C] dark:border-white text-[#1C1C1C] dark:text-white font-semibold h-12 flex items-center justify-center hover:bg-[#1C1C1C] hover:text-white dark:hover:bg-white dark:hover:text-[#121212] transition-colors uppercase tracking-widest text-sm disabled:opacity-50"
                                        >
                                            Buy It Now
                                        </button>
                                    )}
                                    
                                    <button
                                        onClick={toggleWishlistHandler}
                                        className={`px-4 flex items-center justify-center border transition-colors ${
                                            isProductInWishlist
                                            ? 'border-red-500 text-red-500 bg-red-50 dark:bg-red-500/10'
                                            : 'border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:text-red-500 hover:border-red-500'
                                        }`}
                                        title={isProductInWishlist ? "Remove from Wishlist" : "Add to Wishlist"}
                                    >
                                        <FaHeart size={18} className={isProductInWishlist ? "text-red-500" : ""} />
                                    </button>
                                </div>
                            </div>

                            {/* Guarantees */}
                            <div className="bg-[#F8F9FA] dark:bg-[#1e1e1e] rounded-sm p-4 space-y-4">
                                <div className="flex items-start gap-3">
                                    <FaTruck className="text-[#C59D5F] mt-1" size={20} />
                                    <div>
                                        <h4 className="font-semibold text-sm text-[#1C1C1C] dark:text-gray-200">Complimentary Shipping</h4>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Free standard shipping on all orders.</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3 border-t border-gray-200 dark:border-gray-800 pt-4">
                                    <FaShieldAlt className="text-[#C59D5F] mt-1" size={20} />
                                    <div>
                                        <h4 className="font-semibold text-sm text-[#1C1C1C] dark:text-gray-200">Secure Payments & Returns</h4>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">30-day return policy with secure checkout.</p>
                                    </div>
                                </div>
                            </div>

                        </motion.div>
                    </div>
                </div>

                {/* Details & Specs Section */}
                <div className="mt-20 border-t border-gray-200 dark:border-gray-800 pt-16">
                    <h3 className="text-2xl font-serif text-[#1C1C1C] dark:text-white mb-8 text-center uppercase tracking-widest">Product Details</h3>
                    <div className="max-w-3xl mx-auto bg-[#F8F9FA] dark:bg-[#1e1e1e] p-8">
                        <ul className="space-y-4 font-light text-gray-700 dark:text-gray-300">
                            <li className="flex gap-3"><FaCheckCircle className="text-[#C59D5F] mt-1" /> <strong>Fabric:</strong> 100% Premium Material</li>
                            <li className="flex gap-3"><FaCheckCircle className="text-[#C59D5F] mt-1" /> <strong>Fit Type:</strong> {product.fit || 'Modern Tailored Fit'}</li>
                            <li className="flex gap-3"><FaCheckCircle className="text-[#C59D5F] mt-1" /> <strong>Care Instructions:</strong> Professional dry clean recommended</li>
                            <li className="flex gap-3"><FaCheckCircle className="text-[#C59D5F] mt-1" /> <strong>Design Origin:</strong> Designed specifically for Dream Look aesthetics</li>
                        </ul>
                    </div>
                </div>

                {/* Reviews Section */}
                <div className="mt-20 border-t border-gray-200 dark:border-gray-800 pt-16">
                    <div className="flex flex-col md:flex-row gap-12">
                        <div className="md:w-1/3">
                            <h3 className="text-2xl font-serif text-[#1C1C1C] dark:text-white uppercase tracking-widest mb-2">Reviews</h3>
                            <div className="flex items-center gap-2 mb-6">
                                <span className="text-3xl font-semibold text-[#1C1C1C] dark:text-white">{product.rating}</span>
                                <div className="flex text-[#fbbf24]">
                                    {[...Array(5)].map((_, i) => (
                                        <FaStar key={i} size={16} className={i < Math.round(product.rating) ? "text-[#fbbf24]" : "text-gray-300 dark:text-gray-600"} />
                                    ))}
                                </div>
                                <span className="text-gray-500">({product.reviews.length})</span>
                            </div>
                            
                            <h4 className="font-semibold text-[#1C1C1C] dark:text-white mb-4 uppercase tracking-wider text-sm">Review this product</h4>
                            {userInfo ? (
                                <PurchaseVerifiedReview
                                    productId={productId}
                                    userInfo={userInfo}
                                    product={product}
                                    rating={rating}
                                    setRating={setRating}
                                    comment={comment}
                                    setComment={setComment}
                                    submitHandler={submitHandler}
                                    loadingProductReview={loadingProductReview}
                                />
                            ) : (
                                <p className="text-gray-500 text-sm">
                                    Please <Link to="/login" className="text-[#C59D5F] underline">sign in</Link> to write a review.
                                </p>
                            )}
                        </div>

                        <div className="md:w-2/3 space-y-6">
                            {product.reviews.length === 0 ? (
                                <p className="text-gray-500 italic">No reviews yet. Be the first to review this exceptional piece.</p>
                            ) : (
                                product.reviews.map((review) => (
                                    <div key={review._id} className="border-b border-gray-100 dark:border-gray-800 pb-6">
                                        <div className="flex justify-between items-start mb-2">
                                            <div>
                                                <strong className="text-[#1C1C1C] dark:text-white font-medium">{review.name}</strong>
                                                <div className="flex text-[#fbbf24] mt-1">
                                                    {[...Array(review.rating)].map((_, i) => (
                                                        <FaStar key={i} size={12} />
                                                    ))}
                                                </div>
                                            </div>
                                            <span className="text-xs text-gray-400">{review.createdAt.substring(0, 10)}</span>
                                        </div>
                                        <p className="text-gray-600 dark:text-gray-300 text-sm mt-3 leading-relaxed">"{review.comment}"</p>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* Related Products */}
                <div className="mt-24 border-t border-gray-200 dark:border-gray-800 pt-16 text-center">
                    <h3 className="text-2xl font-serif text-[#1C1C1C] dark:text-white uppercase tracking-widest mb-2">Complete The Look</h3>
                    <div className="w-16 h-0.5 bg-[#C59D5F] mx-auto mb-10"></div>
                    <RelatedProducts category={product?.category} productId={product?._id} />
                </div>
            </div>
        </div>
    );
};

// Sub-component for Verified Reviews
const PurchaseVerifiedReview = ({ productId, userInfo, product, rating, setRating, comment, setComment, submitHandler, loadingProductReview }) => {
    const { data: purchaseData, isLoading: checkingPurchase } = useCheckProductPurchaseQuery(productId, {
        skip: !userInfo,
    });

    const alreadyReviewed = product?.reviews?.some((r) => r.user === userInfo?._id);

    if (checkingPurchase) return <p className="text-gray-500 text-sm">Verifying purchase history...</p>;

    if (alreadyReviewed) {
        return (
            <div className="p-4 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 text-sm flex items-center gap-3 rounded-sm">
                <FaCheckCircle /> You have already reviewed this product.
            </div>
        );
    }

    if (!purchaseData?.hasPurchased) {
        return (
            <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-500 text-sm flex items-start gap-3 rounded-sm">
                <FaShoppingBag className="mt-0.5 flex-shrink-0" />
                <p>Only verified buyers can review products. Purchase this to leave a review.</p>
            </div>
        );
    }

    return (
        <form onSubmit={submitHandler} className="space-y-4">
            <div>
                <label className="block text-xs uppercase tracking-wider text-gray-500 mb-2">Rating</label>
                <select
                    className="w-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#1e1e1e] text-[#1C1C1C] dark:text-white px-3 py-2 text-sm focus:outline-none focus:border-[#C59D5F]"
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    required
                >
                    <option value="">Select a rating</option>
                    <option value="5">5 - Exceptional</option>
                    <option value="4">4 - Very Good</option>
                    <option value="3">3 - Good</option>
                    <option value="2">2 - Fair</option>
                    <option value="1">1 - Poor</option>
                </select>
            </div>
            <div>
                <label className="block text-xs uppercase tracking-wider text-gray-500 mb-2">Your Review</label>
                <textarea
                    className="w-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#1e1e1e] text-[#1C1C1C] dark:text-white px-3 py-2 text-sm focus:outline-none focus:border-[#C59D5F] min-h-[100px]"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share your thoughts on the fit, fabric, and style..."
                    required
                ></textarea>
            </div>
            <button
                disabled={loadingProductReview}
                type="submit"
                className="bg-[#1C1C1C] dark:bg-white text-white dark:text-[#121212] px-6 py-2 uppercase tracking-widest text-xs font-semibold hover:bg-[#C59D5F] hover:text-white dark:hover:bg-[#C59D5F] transition-colors w-full disabled:opacity-50"
            >
                {loadingProductReview ? 'Submitting...' : 'Submit Review'}
            </button>
        </form>
    );
};

const RelatedProducts = ({ category, productId }) => {
    const { data, isLoading, error } = useGetProductsQuery({ keyword: category });

    if (isLoading) return <p className="text-gray-500">Loading recommendations...</p>;
    if (error) return null;

    const related = data.products.filter(p => p._id !== productId).slice(0, 4);

    if (related.length === 0) return <p className="text-gray-500 italic">No similar styles available right now.</p>;

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-left">
            {related.map((product) => (
                <ProductItem key={product._id} product={product} />
            ))}
        </div>
    );
}

export default ProductScreen;
