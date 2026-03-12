import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import CheckoutSteps from '../components/CheckoutSteps';
import { savePaymentMethod, toggleLoyaltyPoints } from '../slices/cartSlice';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';
import { FaMoneyBillWave, FaCreditCard, FaLock, FaShieldAlt, FaTrophy } from 'react-icons/fa';

const PaymentScreen = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const cart = useSelector((state) => state.cart);
    const { userInfo } = useSelector((state) => state.auth);
    const { shippingAddress } = cart;

    const [paymentMethod, setPaymentMethod] = useState('UPI');
    const [usePoints, setUsePoints] = useState(cart.redeemedPoints > 0);

    useEffect(() => {
        if (!shippingAddress?.addressLine1) {
            navigate('/shipping');
        }
    }, [shippingAddress, navigate]);

    const handlePointsToggle = () => {
        if (usePoints) {
            // Disabling
            dispatch(toggleLoyaltyPoints(0));
            setUsePoints(false);
            toast.info('Loyalty points removed');
        } else {
            // Enabling
            if (userInfo.rewardPoints > 0) {
                // Determine max points based on total (Assume 1pt = ₹1, and max 50% order value)
                const maxUsable = Math.min(userInfo.rewardPoints, (cart.itemsPrice - cart.discountPrice) * 0.5);

                if (maxUsable < 1) {
                    toast.error('Order value must be higher to redeem points');
                    return;
                }

                dispatch(toggleLoyaltyPoints(Math.floor(maxUsable)));
                setUsePoints(true);
                toast.success(`₹${Math.floor(maxUsable)} in Reward Points Applied!`);
            }
        }
    };

    const submitHandler = () => {
        // COD Security Validation
        if (paymentMethod === 'COD' && shippingAddress.codAvailable === false) {
            toast.error('Cash on Delivery is unavailable for your selected pincode.');
            return;
        }

        dispatch(savePaymentMethod(paymentMethod));
        navigate('/placeorder');
    };

    return (
        <div className="bg-white dark:bg-[#121212] min-h-screen pt-24 pb-20 transition-colors duration-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                
                <div className="mb-10 text-center flex flex-col items-center">
                    <CheckoutSteps step1 step2 step3 />
                    <h1 className="text-3xl mt-8 font-serif text-[#1C1C1C] dark:text-white uppercase tracking-widest mb-2">Payment Details</h1>
                    <div className="w-16 h-0.5 bg-[#C59D5F] mx-auto mb-6"></div>
                </div>

                <div className="flex flex-col lg:flex-row gap-12 lg:gap-16">
                    
                    {/* Left Column: Payment Methods */}
                    <motion.div 
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="w-full lg:w-2/3"
                    >
                        <h2 className="text-lg font-serif text-[#1C1C1C] dark:text-white uppercase tracking-widest mb-6 flex items-center gap-2">
                            <FaCreditCard className="text-[#C59D5F]" /> Secure Payment
                        </h2>

                        <div className="space-y-6">
                            
                            {/* Loyalty Points Section */}
                            {userInfo?.rewardPoints > 0 && (
                                <div className="bg-[#F8F9FA] dark:bg-[#1e1e1e] border border-[#C59D5F] p-6 lg:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 relative overflow-hidden">
                                    <div className="absolute -right-10 -top-10 opacity-5 w-40 h-40">
                                        <FaTrophy className="w-full h-full text-[#C59D5F]" />
                                    </div>
                                    <div className="z-10">
                                        <h3 className="text-[#C59D5F] font-bold uppercase tracking-widest text-sm mb-2 flex items-center gap-2">
                                            <FaTrophy /> {userInfo.rewardPoints} Reward Points Available
                                        </h3>
                                        <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed max-w-sm">
                                            You can redeem your points for a discount up to 50% of your cart value. 1 Point = ₹1.
                                        </p>
                                    </div>
                                    <button
                                        onClick={handlePointsToggle}
                                        className={`z-10 px-6 py-3 uppercase tracking-widest text-[10px] font-bold border transition-colors whitespace-nowrap ${
                                            usePoints 
                                                ? 'bg-[#C59D5F] border-[#C59D5F] text-white hover:bg-[#a6824a] hover:border-[#a6824a]' 
                                                : 'border-[#C59D5F] text-[#C59D5F] hover:bg-[#C59D5F] hover:text-white'
                                        }`}
                                    >
                                        {usePoints ? 'Remove Points' : 'Apply Points'}
                                    </button>
                                </div>
                            )}

                            {/* Payment Options */}
                            <div className="space-y-4">
                                
                                {/* 1. UPI Payment */}
                                <div 
                                    className={`border transition-all cursor-pointer ${paymentMethod === 'UPI' ? 'border-[#C59D5F] bg-[#FCF8F2] dark:bg-[#1C1812]' : 'border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700'}`}
                                    onClick={() => setPaymentMethod('UPI')}
                                >
                                    <div className="p-6 flex items-start gap-4">
                                        <div className={`mt-1 w-5 h-5 rounded-full border flex-shrink-0 flex items-center justify-center ${paymentMethod === 'UPI' ? 'border-[#C59D5F]' : 'border-gray-400 dark:border-gray-600'}`}>
                                            {paymentMethod === 'UPI' && <div className="w-2.5 h-2.5 rounded-full bg-[#C59D5F]"></div>}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
                                                <h4 className="font-semibold text-[#1C1C1C] dark:text-white uppercase tracking-wider text-sm flex items-center gap-2">
                                                    UPI, Cards & NetBanking
                                                </h4>
                                                <div className="flex gap-2">
                                                    <img src="https://upload.wikimedia.org/wikipedia/commons/e/e1/UPI-Logo-vector.svg" alt="UPI" className="h-4 object-contain opacity-70 grayscale hover:grayscale-0 transition-opacity" />
                                                    <img src="https://upload.wikimedia.org/wikipedia/commons/f/f2/Google_Pay_Logo.svg" alt="GPay" className="h-4 object-contain opacity-70 grayscale hover:grayscale-0 transition-opacity" />
                                                    <img src="https://upload.wikimedia.org/wikipedia/commons/7/71/PhonePe_Logo.svg" alt="PhonePe" className="h-4 object-contain opacity-70 grayscale hover:grayscale-0 transition-opacity" />
                                                </div>
                                            </div>
                                            
                                            {paymentMethod === 'UPI' && (
                                                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-4 text-xs tracking-wide text-gray-500 font-light leading-relaxed">
                                                    You will be securely redirected to Razorpay to complete your purchase using your preferred UPI app, debit/credit card, or netbanking.
                                                </motion.div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* 2. Cash on Delivery */}
                                <div 
                                    className={`border transition-all ${shippingAddress.codAvailable === false ? 'opacity-50 cursor-not-allowed bg-gray-50 dark:bg-[#1a1a1a]' : 'cursor-pointer hover:border-gray-300 dark:hover:border-gray-700'} ${paymentMethod === 'COD' ? 'border-[#C59D5F] bg-[#FCF8F2] dark:bg-[#1C1812]' : 'border-gray-200 dark:border-gray-800'}`}
                                    onClick={() => {
                                        if (shippingAddress.codAvailable !== false) setPaymentMethod('COD');
                                    }}
                                >
                                    <div className="p-6 flex items-start gap-4">
                                        <div className={`mt-1 w-5 h-5 rounded-full border flex-shrink-0 flex items-center justify-center ${paymentMethod === 'COD' ? 'border-[#C59D5F]' : 'border-gray-400 dark:border-gray-600'}`}>
                                            {paymentMethod === 'COD' && <div className="w-2.5 h-2.5 rounded-full bg-[#C59D5F]"></div>}
                                        </div>
                                        <div className="flex-1">
                                            <h4 className="font-semibold text-[#1C1C1C] dark:text-white uppercase tracking-wider text-sm flex items-center gap-2 mb-2">
                                                <FaMoneyBillWave className="text-green-600" /> Cash On Delivery (COD)
                                            </h4>
                                            
                                            {paymentMethod === 'COD' && shippingAddress.codAvailable !== false && (
                                                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-4 text-xs tracking-wide text-gray-500 font-light leading-relaxed">
                                                    Pay ₹{cart.totalPrice} in cash or via UPI scan to our delivery partner upon receiving your package.
                                                </motion.div>
                                            )}

                                            {shippingAddress.codAvailable === false && (
                                                <div className="mt-2 text-xs tracking-wide text-red-500 font-medium">
                                                    * COD is currently disabled for Pincode: {shippingAddress.postalCode}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                            </div>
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

                            <div className="space-y-4 mb-6 border-b border-gray-200 dark:border-gray-800 pb-6 text-sm">
                                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                                    <span>Merchandise</span>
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
                                    <div className="flex justify-between text-[#C59D5F] font-medium">
                                        <span>Reward Points Applied</span>
                                        <span>-₹{cart.redeemedPointsPrice}</span>
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-between items-end mb-8">
                                <span className="text-sm font-medium uppercase tracking-widest text-[#1C1C1C] dark:text-white">Total</span>
                                <span className="text-2xl font-serif text-[#1C1C1C] dark:text-white">₹{cart.totalPrice}</span>
                            </div>

                            <button 
                                onClick={submitHandler} 
                                className="w-full bg-[#1C1C1C] dark:bg-white text-white dark:text-[#121212] py-4 uppercase tracking-widest text-sm font-semibold hover:bg-[#C59D5F] dark:hover:bg-[#C59D5F] dark:hover:text-white transition-colors flex items-center justify-center gap-2"
                            >
                                <FaLock size={12} /> Review Order
                            </button>

                            <div className="mt-6 flex items-center justify-center gap-2 text-xs text-gray-400 uppercase tracking-widest text-center">
                                <FaShieldAlt /> 100% Secure Checkout
                            </div>

                        </div>
                    </motion.div>
                </div>
            </div>
        </div>
    );
};

export default PaymentScreen;
