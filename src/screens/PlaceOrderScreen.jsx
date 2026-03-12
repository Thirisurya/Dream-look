import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import CheckoutSteps from '../components/CheckoutSteps';
import { useCreateOrderMutation, useGetRazorpayKeyIdQuery, useCreateRazorpayOrderMutation, useVerifyRazorpayOrderMutation } from '../slices/ordersApiSlice';
import { clearCartItems } from '../slices/cartSlice';
import { loadRazorpay } from '../utils/loadRazorpay';
import { motion } from 'framer-motion';
import { FaMapMarkerAlt, FaCreditCard, FaBox, FaShieldAlt, FaTrophy } from 'react-icons/fa';

const PlaceOrderScreen = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const cart = useSelector((state) => state.cart);
    const { userInfo } = useSelector((state) => state.auth);

    const [createOrder, { isLoading }] = useCreateOrderMutation();
    const { data: razorpayKey, isLoading: loadingRazorpayKey } = useGetRazorpayKeyIdQuery();
    const [createRazorpayOrder, { isLoading: loadingRazorpayCreate }] = useCreateRazorpayOrderMutation();
    const [verifyRazorpayOrder, { isLoading: loadingRazorpayVerify }] = useVerifyRazorpayOrderMutation();

    useEffect(() => {
        if (!cart.shippingAddress?.addressLine1) {
            navigate('/shipping');
        } else if (!cart.paymentMethod) {
            navigate('/payment');
        }
    }, [cart.paymentMethod, cart.shippingAddress, navigate]);

    const placeOrderHandler = async () => {
        try {
            const res = await createOrder({
                orderItems: cart.cartItems.map((item) => ({
                    ...item,
                    product: item._id,
                })),
                shippingAddress: cart.shippingAddress,
                shippingMethod: cart.shippingAddress.shippingMethod,
                paymentMethod: cart.paymentMethod,
                estimatedDeliveryDate: cart.shippingAddress.estimatedDays ? new Date(new Date().setDate(new Date().getDate() + cart.shippingAddress.estimatedDays)) : undefined,
                itemsPrice: cart.itemsPrice,
                shippingPrice: cart.shippingPrice,
                taxPrice: cart.taxPrice,
                totalPrice: cart.totalPrice,
                pointsRedeemed: cart.redeemedPointsPrice || 0,
                discountPrice: cart.discountPrice || 0,
            }).unwrap();

            // Handle COD Payment flow
            if (cart.paymentMethod === 'COD') {
                dispatch(clearCartItems());
                toast.success('Order Placed Successfully via COD!');
                navigate(`/order/${res._id}`);
                return;
            }

            // Handle UPI/Razorpay Payment flow immediately
            if (cart.paymentMethod === 'UPI') {
                const isLoaded = await loadRazorpay();
                if (!isLoaded) {
                    toast.error('Razorpay SDK failed to load. Are you online?');
                    navigate(`/order/${res._id}`); // Give them a chance to pay on order screen
                    return;
                }

                const { id: rpOrderId, amount, currency } = await createRazorpayOrder(res._id).unwrap();

                const options = {
                    key: razorpayKey.keyId,
                    amount: amount.toString(),
                    currency: currency,
                    name: 'Dream Look Smart Hub',
                    description: `Payment for Order ${res._id}`,
                    image: '/images/dl-logo.png', // Optional
                    order_id: rpOrderId,
                    handler: async function (response) {
                        try {
                            await verifyRazorpayOrder({
                                orderId: res._id,
                                paymentDetails: {
                                    razorpay_order_id: response.razorpay_order_id,
                                    razorpay_payment_id: response.razorpay_payment_id,
                                    razorpay_signature: response.razorpay_signature,
                                }
                            }).unwrap();

                            dispatch(clearCartItems());
                            toast.success('Payment successfully processed! Order Placed.');
                            navigate(`/order/${res._id}`);
                        } catch (err) {
                            toast.error(err?.data?.message || 'Payment Verification Failed, try paying from Order page');
                            dispatch(clearCartItems());
                            navigate(`/order/${res._id}`);
                        }
                    },
                    modal: {
                        ondismiss: function () {
                            toast.error('Payment Canceled. Your order was saved, you can complete payment now.');
                            dispatch(clearCartItems());
                            navigate(`/order/${res._id}`);
                        }
                    },
                    prefill: {
                        name: userInfo?.name || '',
                        email: userInfo?.email || '',
                        contact: cart.shippingAddress.phone || ''
                    },
                    theme: {
                        color: '#1C1C1C' // Matches dark theme
                    }
                };

                const paymentObject = new window.Razorpay(options);
                paymentObject.open();
            }

        } catch (error) {
            toast.error(error?.data?.message || error.error || 'Failed to place order');
        }
    };

    return (
        <div className="bg-white dark:bg-[#121212] min-h-screen pt-24 pb-20 transition-colors duration-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                
                <div className="mb-10 text-center flex flex-col items-center">
                    <CheckoutSteps step1 step2 step3 step4 />
                    <h1 className="text-3xl mt-8 font-serif text-[#1C1C1C] dark:text-white uppercase tracking-widest mb-2">Review Your Order</h1>
                    <div className="w-16 h-0.5 bg-[#C59D5F] mx-auto mb-6"></div>
                </div>

                <div className="flex flex-col lg:flex-row gap-12 lg:gap-16">
                    
                    {/* Left Column: Order Details */}
                    <motion.div 
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="w-full lg:w-2/3 space-y-8"
                    >
                        
                        {/* Shipping Details Card */}
                        <div className="bg-white dark:bg-[#1e1e1e] p-6 border border-gray-100 dark:border-gray-800">
                            <h2 className="text-lg font-serif text-[#1C1C1C] dark:text-white uppercase tracking-widest mb-4 flex items-center gap-2 border-b border-gray-100 dark:border-gray-800 pb-4">
                                <FaMapMarkerAlt className="text-[#C59D5F]" /> Destination
                            </h2>
                            <div className="text-sm text-gray-600 dark:text-gray-400 font-light leading-relaxed">
                                <p className="mb-2"><strong className="font-semibold text-[#1C1C1C] dark:text-gray-300">Name:</strong> {cart.shippingAddress.fullName}</p>
                                <p className="mb-2"><strong className="font-semibold text-[#1C1C1C] dark:text-gray-300">Phone:</strong> +91 {cart.shippingAddress.phone}</p>
                                <p className="mb-4"><strong className="font-semibold text-[#1C1C1C] dark:text-gray-300">Address:</strong> {cart.shippingAddress.addressLine1}{cart.shippingAddress.addressLine2 && `, ${cart.shippingAddress.addressLine2}`}, {cart.shippingAddress.city}, {cart.shippingAddress.state} - {cart.shippingAddress.postalCode}</p>
                                <p className="inline-block border border-[#C59D5F] text-[#C59D5F] px-3 py-1 text-xs uppercase tracking-widest font-semibold bg-[#FCF8F2] dark:bg-[#1A1813]">
                                    {cart.shippingAddress.shippingMethod} Delivery
                                </p>
                            </div>
                        </div>

                        {/* Payment Method Card */}
                        <div className="bg-white dark:bg-[#1e1e1e] p-6 border border-gray-100 dark:border-gray-800">
                            <h2 className="text-lg font-serif text-[#1C1C1C] dark:text-white uppercase tracking-widest mb-4 flex items-center gap-2 border-b border-gray-100 dark:border-gray-800 pb-4">
                                <FaCreditCard className="text-[#C59D5F]" /> Payment Method
                            </h2>
                            <p className="text-sm text-[#1C1C1C] dark:text-gray-300 font-medium tracking-wide">
                                {cart.paymentMethod === 'UPI' ? 'UPI, Credit/Debit Card, or NetBanking (Razorpay)' : 'Cash on Delivery (COD)'}
                            </p>
                        </div>

                        {/* Order Items Card */}
                        <div className="bg-white dark:bg-[#1e1e1e] p-6 border border-gray-100 dark:border-gray-800">
                            <h2 className="text-lg font-serif text-[#1C1C1C] dark:text-white uppercase tracking-widest mb-4 flex items-center gap-2 border-b border-gray-100 dark:border-gray-800 pb-4">
                                <FaBox className="text-[#C59D5F]" /> Selected Items
                            </h2>
                            
                            {cart.cartItems.length === 0 ? (
                                <p className="text-sm text-gray-500 font-light italic">Your cart is currently empty.</p>
                            ) : (
                                <div className="space-y-6">
                                    {cart.cartItems.map((item, index) => (
                                        <div key={index} className="flex items-center gap-4">
                                            <div className="w-20 h-24 flex-shrink-0 bg-gray-100 dark:bg-gray-800 overflow-hidden relative">
                                                <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                            </div>
                                            <div className="flex-1">
                                                <Link to={`/product/${item.product}`} className="font-serif text-[#1C1C1C] dark:text-white hover:text-[#C59D5F] transition-colors text-sm lg:text-base line-clamp-1">
                                                    {item.name}
                                                </Link>
                                                {item.size && <p className="text-xs text-gray-500 uppercase tracking-widest mt-1">Size: {item.size}</p>}
                                                <div className="mt-2 text-sm font-semibold text-[#1C1C1C] dark:text-white">
                                                    {item.qty} × ₹{item.price} <span className="text-gray-400 font-light mx-2">=</span> ₹{item.qty * item.price}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </motion.div>

                    {/* Right Column: Order Summary (Sticky) */}
                    <motion.div 
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="w-full lg:w-1/3"
                    >
                        <div className="sticky top-28 bg-[#F8F9FA] dark:bg-[#1e1e1e] p-6 lg:p-8 border border-gray-100 dark:border-gray-800">
                            
                            <h3 className="text-lg font-serif text-[#1C1C1C] dark:text-white uppercase tracking-widest mb-6 border-b border-gray-200 dark:border-gray-800 pb-4">
                                Order Summary
                            </h3>

                            <div className="space-y-4 mb-6 text-sm">
                                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                                    <span>Merchandise Total</span>
                                    <span className="text-[#1C1C1C] dark:text-white">₹{cart.itemsPrice}</span>
                                </div>

                                {cart.discountPrice > 0 && (
                                    <div className="flex justify-between text-green-600">
                                        <span>Coupon Discount</span>
                                        <span className="font-medium">-₹{cart.discountPrice}</span>
                                    </div>
                                )}

                                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                                    <span>Estimated Shipping</span>
                                    <span className={cart.shippingPrice === '0.00' ? 'text-green-600 font-medium uppercase tracking-wider text-xs' : 'text-[#1C1C1C] dark:text-white'}>
                                        {cart.shippingPrice === '0.00' ? 'Free' : `₹${cart.shippingPrice}`}
                                    </span>
                                </div>

                                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                                    <span>Estimated Taxes (GST)</span>
                                    <span className="text-[#1C1C1C] dark:text-white">₹{cart.taxPrice}</span>
                                </div>

                                {cart.redeemedPointsPrice > 0 && (
                                    <div className="flex justify-between text-[#C59D5F] font-medium border-t border-gray-200 dark:border-gray-800 pt-4 mt-2">
                                        <span className="flex items-center gap-2"><FaTrophy /> Reward Points</span>
                                        <span>-₹{cart.redeemedPointsPrice}</span>
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-between items-end mb-8 border-t border-[#1C1C1C] dark:border-gray-600 pt-6 mt-6">
                                <span className="text-sm font-medium uppercase tracking-widest text-[#1C1C1C] dark:text-white">Total Amount</span>
                                <span className="text-3xl font-serif text-[#C59D5F]">₹{cart.totalPrice}</span>
                            </div>

                            <button 
                                onClick={placeOrderHandler} 
                                disabled={cart.cartItems.length === 0 || isLoading || loadingRazorpayCreate}
                                className="w-full bg-[#1C1C1C] dark:bg-white text-white dark:text-[#121212] py-4 uppercase tracking-widest text-sm font-semibold hover:bg-[#C59D5F] dark:hover:bg-[#C59D5F] dark:hover:text-white transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                            >
                                {isLoading || loadingRazorpayCreate ? 'Processing...' : cart.paymentMethod === 'UPI' ? 'Pay Securely Now' : 'Confirm Order (COD)'}
                            </button>

                            <div className="mt-6 flex flex-col items-center justify-center gap-2 text-xs text-gray-400 uppercase tracking-widest text-center">
                                <div className="flex items-center gap-2"><FaShieldAlt /> Safe & Secure Checkout</div>
                                <p className="text-[10px] lowercase italic text-gray-500 mt-1">By placing your order, you agree to our Terms of Service & Privacy Policy.</p>
                            </div>

                        </div>
                    </motion.div>
                </div>
            </div>
        </div>
    );
};

export default PlaceOrderScreen;
