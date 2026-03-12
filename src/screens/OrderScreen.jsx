import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { PayPalScriptProvider, PayPalButtons } from '@paypal/react-paypal-js';
import {
    useGetOrderDetailsQuery,
    useDeliverOrderMutation,
    useGetPaypalClientIdQuery,
    useGetRazorpayKeyIdQuery,
    usePayOrderMutation,
    useCreateRazorpayOrderMutation,
    useVerifyRazorpayOrderMutation,
    useUpdateOrderStatusMutation,
    useRequestOrderReturnMutation
} from '../slices/ordersApiSlice';
import { toast } from 'react-toastify';
import { loadRazorpay } from '../utils/loadRazorpay';
import { motion } from 'framer-motion';
import { FaMapMarkerAlt, FaCreditCard, FaBox, FaDownload, FaTruck, FaCheckCircle, FaExclamationCircle, FaUserShield } from 'react-icons/fa';
import { BASE_URL } from '../constants';

const OrderScreen = () => {
    const { id: orderId } = useParams();

    const { data: order, isLoading, error, refetch } = useGetOrderDetailsQuery(orderId);

    const [deliverOrder, { isLoading: loadingDeliver }] = useDeliverOrderMutation();
    const [updateOrderStatus, { isLoading: loadingStatusUpdate }] = useUpdateOrderStatusMutation();
    const [payOrder, { isLoading: loadingPay }] = usePayOrderMutation();

    const EXPECTED_STAGES = ['Placed', 'Confirmed', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered'];

    // Return State
    const [requestOrderReturn, { isLoading: loadingReturn }] = useRequestOrderReturnMutation();
    const [returnReason, setReturnReason] = useState('');
    const [showReturnForm, setShowReturnForm] = useState(false);

    // Admin state
    const [adminStatus, setAdminStatus] = useState('Confirmed');
    const [adminLocation, setAdminLocation] = useState('');
    const [adminDesc, setAdminDesc] = useState('');

    const [createRazorpayOrder, { isLoading: loadingRazorpayCreate }] = useCreateRazorpayOrderMutation();
    const [verifyRazorpayOrder, { isLoading: loadingRazorpayVerify }] = useVerifyRazorpayOrderMutation();

    const { data: paypal, isLoading: loadingPayPal } = useGetPaypalClientIdQuery();
    const { data: razorpayKey, isLoading: loadingRazorpayKey } = useGetRazorpayKeyIdQuery();

    const { userInfo } = useSelector((state) => state.auth);

    const deliverHandler = async () => {
        try {
            await deliverOrder(orderId);
            refetch();
            toast.success('Order delivered');
        } catch (err) {
            toast.error(err?.data?.message || err.error);
        }
    }

    const handleStatusUpdate = async (e) => {
        e.preventDefault();
        try {
            await updateOrderStatus({
                orderId,
                statusData: {
                    status: adminStatus,
                    location: adminLocation,
                    description: adminDesc
                }
            }).unwrap();
            refetch();
            toast.success(`Order marked as ${adminStatus}`);
            setAdminLocation('');
            setAdminDesc('');
        } catch (err) {
            toast.error(err?.data?.message || err.error);
        }
    }

    const onApprove = async (data, actions) => {
        return actions.order.capture().then(async function (details) {
            try {
                await payOrder({ orderId, details });
                refetch();
                toast.success('Payment successful');
            } catch (err) {
                toast.error(err?.data?.message || err.error);
            }
        });
    }

    const onError = (err) => {
        toast.error(err.message);
    }

    const createOrder = (data, actions) => {
        return actions.order.create({
            purchase_units: [
                {
                    amount: {
                        value: order.totalPrice,
                    },
                },
            ],
        });
    }

    const payWithRazorpay = async () => {
        if (!razorpayKey) {
            toast.error('Gateway key missing');
            return;
        }

        try {
            const res = await loadRazorpay();
            if (!res) {
                toast.error('Razorpay SDK failed to load. Are you online?');
                return;
            }

            // Create Order on Backend
            const { id: rpOrderId, amount, currency } = await createRazorpayOrder(orderId).unwrap();

            const options = {
                key: razorpayKey.keyId,
                amount: amount, // Must be an integer (paise)
                currency: currency,
                name: 'Dream Look Smart Hub',
                description: `Payment for Order ${orderId}`,
                image: '/images/dl-logo.png', // Optional
                order_id: rpOrderId,
                handler: async function (response) {
                    try {
                        await verifyRazorpayOrder({
                            orderId,
                            paymentDetails: {
                                razorpay_order_id: response.razorpay_order_id,
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_signature: response.razorpay_signature,
                            }
                        }).unwrap();

                        toast.success('Payment successfully processed!');
                        refetch();
                    } catch (err) {
                        toast.error(err?.data?.message || 'Payment Verification Failed');
                    }
                },
                prefill: {
                    name: userInfo.name,
                    email: userInfo.email,
                    contact: order.shippingAddress.phone || ''
                },
                theme: {
                    color: '#1C1C1C' // matches dark theme
                }
            };

            const paymentObject = new window.Razorpay(options);
            paymentObject.open();

        } catch (error) {
            toast.error(error?.data?.message || 'Failed to open Razorpay checkout');
        }
    };

    const downloadInvoiceHandler = async () => {
        try {
            const response = await fetch(`${BASE_URL}/api/orders/${orderId}/invoice`, {
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                },
            });

            if (!response.ok) throw new Error('Invoice generation failed');

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `Invoice-${orderId}.pdf`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(url);
            toast.success('Invoice Downloaded Successfully');
        } catch (error) {
            toast.error('Error downloading invoice. Please try again.');
        }
    };

    const handleReturnSubmit = async (e) => {
        e.preventDefault();
        try {
            await requestOrderReturn({ orderId, reason: returnReason }).unwrap();
            toast.success('Return Requested Successfully');
            setShowReturnForm(false);
            refetch();
        } catch (err) {
            toast.error(err?.data?.message || err.error);
        }
    };

    // Calculate if return is allowed (7 days from delivery)
    let canReturn = false;
    let daysSinceDelivered = 0;
    if (order?.isDelivered && order?.deliveredAt) {
        const diffTime = Math.abs(new Date() - new Date(order.deliveredAt));
        daysSinceDelivered = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if (daysSinceDelivered <= 7 && order.returnStatus === 'Not Requested') {
            canReturn = true;
        }
    }

    if (isLoading) {
        return (
            <div className="min-h-screen pt-24 pb-20 flex items-center justify-center bg-white dark:bg-[#121212]">
                <div className="w-12 h-12 border-2 border-[#C59D5F] border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen pt-24 pb-20 flex items-center justify-center bg-white dark:bg-[#121212]">
                <div className="text-center p-8 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900 rounded">
                    <FaExclamationCircle className="mx-auto text-4xl mb-4" />
                    <p className="font-semibold">{error?.data?.message || error.error}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white dark:bg-[#121212] min-h-screen pt-24 pb-20 transition-colors duration-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                
                <div className="mb-10 flex flex-col items-center sm:items-start text-center sm:text-left sm:flex-row sm:justify-between border-b border-gray-200 dark:border-gray-800 pb-6 gap-4">
                    <div>
                        <p className="text-sm text-gray-500 uppercase tracking-widest mb-2 font-semibold">Order Details</p>
                        <h1 className="text-2xl sm:text-3xl font-serif text-[#1C1C1C] dark:text-white uppercase tracking-wider">#{order._id.substring(0, 8)}...</h1>
                    </div>
                    {order.isPaid && (
                        <button 
                            onClick={downloadInvoiceHandler}
                            className="flex items-center gap-2 border border-[#C59D5F] text-[#C59D5F] hover:bg-[#C59D5F] hover:text-white px-5 py-2 text-xs uppercase tracking-widest font-bold transition-colors"
                        >
                            <FaDownload /> Download Invoice
                        </button>
                    )}
                </div>

                <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
                    
                    {/* Left Column: Order Timeline & Details */}
                    <div className="w-full lg:w-2/3 space-y-8">
                        
                        {/* Status Timeline Card */}
                        <div className="bg-[#F8F9FA] dark:bg-[#1e1e1e] p-6 sm:p-8 border border-gray-100 dark:border-gray-800">
                            <h2 className="text-lg font-serif text-[#1C1C1C] dark:text-white uppercase tracking-widest mb-8 flex items-center gap-2">
                                <FaTruck className="text-[#C59D5F]" /> Delivery Status
                            </h2>

                            <div className="relative pl-6 sm:pl-8 border-l-2 border-gray-200 dark:border-gray-700 ml-3 sm:ml-4 space-y-10 pb-4">
                                {EXPECTED_STAGES.map((stage, index) => {
                                    const historicalMatch = order.trackingTimeline?.find(t => t.status === stage);
                                    const isCompleted = !!historicalMatch;
                                    const currentIndex = EXPECTED_STAGES.indexOf(order.currentStatus);
                                    let isNextActive = false;
                                    
                                    if (!isCompleted && index === currentIndex + 1) {
                                        isNextActive = true;
                                    }

                                    return (
                                        <div key={stage} className="relative">
                                            {/* Step Indicator */}
                                            <div className={`absolute -left-[35px] sm:-left-[43px] w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-bold text-xs sm:text-sm border-2 ${
                                                isCompleted 
                                                    ? 'bg-[#C59D5F] border-[#C59D5F] text-white' 
                                                    : isNextActive
                                                        ? 'bg-white dark:bg-[#1A1813] border-[#C59D5F] text-[#C59D5F]'
                                                        : 'bg-white dark:bg-[#121212] border-gray-300 dark:border-gray-600 text-gray-400'
                                            }`}>
                                                {isCompleted ? <FaCheckCircle /> : index + 1}
                                            </div>

                                            {/* Step Content */}
                                            <div className={`${isCompleted ? 'opacity-100' : isNextActive ? 'opacity-80' : 'opacity-40'}`}>
                                                <h4 className="text-base sm:text-lg font-semibold text-[#1C1C1C] dark:text-white">{stage}</h4>
                                                
                                                {isCompleted && historicalMatch && (
                                                    <span className="text-xs text-gray-500 uppercase tracking-widest mt-1 block font-medium">
                                                        {new Date(historicalMatch.timestamp).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                                                    </span>
                                                )}
                                                
                                                {isCompleted && historicalMatch?.description && (
                                                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-2 font-light leading-relaxed">
                                                        {historicalMatch.description}
                                                    </p>
                                                )}
                                                
                                                {isCompleted && historicalMatch?.location && (
                                                    <p className="text-sm text-[#1C1C1C] dark:text-gray-300 mt-1 font-medium italic flex items-center gap-1">
                                                        <FaMapMarkerAlt className="text-[#C59D5F]" /> {historicalMatch.location}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>

                            {order.returnStatus !== 'Not Requested' && (
                                <div className="mt-8 bg-[#FCF8F2] dark:bg-[#1A1813] border border-[#C59D5F] p-4">
                                    <h3 className="text-[#C59D5F] text-sm uppercase tracking-widest font-bold mb-2">Return Status: {order.returnStatus}</h3>
                                    <p className="text-sm text-gray-700 dark:text-gray-300"><strong className="font-semibold">Reason:</strong> {order.returnReason}</p>
                                </div>
                            )}

                            {!order.isDelivered && order.estimatedDeliveryDate && (
                                <p className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-800 text-center text-sm font-light text-gray-500">
                                    Estimated Delivery: <strong className="text-[#1C1C1C] dark:text-white font-medium">{new Date(order.estimatedDeliveryDate).toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</strong>
                                </p>
                            )}

                            {canReturn && !showReturnForm && (
                                <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-800 text-center">
                                    <p className="text-xs text-gray-500 uppercase tracking-widest mb-4">Delivered {daysSinceDelivered} days ago. Eligible for return within 7 days.</p>
                                    <button 
                                        onClick={() => setShowReturnForm(true)}
                                        className="text-xs uppercase tracking-widest font-bold border border-gray-300 dark:border-gray-700 px-6 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                                    >
                                        Report Issue / Request Return
                                    </button>
                                </div>
                            )}

                            {showReturnForm && (
                                <motion.form 
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    onSubmit={handleReturnSubmit} 
                                    className="mt-8 bg-white dark:bg-[#252525] p-6 border border-gray-200 dark:border-gray-700"
                                >
                                    <h3 className="text-sm uppercase tracking-widest font-bold text-[#1C1C1C] dark:text-white mb-2">Initiate Return</h3>
                                    <p className="text-xs text-gray-500 mb-4">Our returns team will review your request and contact you within 24 hours.</p>
                                    
                                    <textarea
                                        value={returnReason}
                                        onChange={(e) => setReturnReason(e.target.value)}
                                        required
                                        placeholder="Please provide a reason for return (e.g., wrong size, defective item)..."
                                        className="w-full bg-gray-50 dark:bg-[#1a1a1a] border border-gray-200 dark:border-gray-700 text-[#1C1C1C] dark:text-white p-3 text-sm focus:outline-none focus:border-[#C59D5F] min-h-[100px] mb-4 transition-colors"
                                    />
                                    
                                    <div className="flex gap-4">
                                        <button 
                                            type="submit" 
                                            disabled={loadingReturn}
                                            className="bg-[#1C1C1C] dark:bg-white text-white dark:text-[#121212] px-6 py-2 text-xs uppercase tracking-widest font-bold hover:bg-[#C59D5F] dark:hover:bg-[#C59D5F] dark:hover:text-white transition-colors"
                                        >
                                            {loadingReturn ? 'Submitting...' : 'Submit Request'}
                                        </button>
                                        <button 
                                            type="button" 
                                            onClick={() => setShowReturnForm(false)}
                                            className="text-xs uppercase tracking-widest font-bold text-gray-500 hover:text-[#1C1C1C] dark:hover:text-white transition-colors"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </motion.form>
                            )}
                        </div>

                        {/* Order Items Card */}
                        <div className="bg-white dark:bg-[#1e1e1e] p-6 border border-gray-100 dark:border-gray-800">
                            <h2 className="text-lg font-serif text-[#1C1C1C] dark:text-white uppercase tracking-widest mb-6 flex items-center gap-2 border-b border-gray-100 dark:border-gray-800 pb-4">
                                <FaBox className="text-[#C59D5F]" /> Order Items
                            </h2>
                            
                            {order.orderItems.length === 0 ? (
                                <p className="text-sm text-gray-500 font-light italic">Order is empty.</p>
                            ) : (
                                <div className="space-y-6">
                                    {order.orderItems.map((item, index) => (
                                        <div key={index} className="flex flex-col sm:flex-row sm:items-center gap-4 border-b border-gray-50 dark:border-gray-800 pb-4 last:border-0 last:pb-0">
                                            <div className="w-20 h-24 flex-shrink-0 bg-gray-100 dark:bg-gray-800 overflow-hidden relative">
                                                <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                            </div>
                                            <div className="flex-1">
                                                <Link to={`/product/${item.product}`} className="font-serif text-[#1C1C1C] dark:text-white hover:text-[#C59D5F] transition-colors text-sm lg:text-base line-clamp-2">
                                                    {item.name}
                                                </Link>
                                                {item.size && <p className="text-xs text-gray-500 uppercase tracking-widest mt-1">Size: {item.size}</p>}
                                            </div>
                                            <div className="text-sm font-semibold text-[#1C1C1C] dark:text-white sm:text-right">
                                                <span className="text-gray-400 font-light mr-2 block sm:inline">{item.qty} × ₹{item.price}</span>
                                                <span className="text-base">₹{(item.qty * item.price).toFixed(2)}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {/* Shipping Details */}
                            <div className="bg-white dark:bg-[#1e1e1e] p-6 border border-gray-100 dark:border-gray-800">
                                <h2 className="text-sm font-serif text-[#1C1C1C] dark:text-white uppercase tracking-widest mb-4 flex items-center gap-2 pb-2 border-b border-gray-100 dark:border-gray-800">
                                    <FaMapMarkerAlt className="text-[#C59D5F]" /> Shipping Address
                                </h2>
                                <div className="text-sm text-gray-600 dark:text-gray-400 font-light leading-relaxed">
                                    <p className="font-semibold text-[#1C1C1C] dark:text-gray-300 mb-1">{order.shippingAddress.fullName || order.user.name}</p>
                                    <p className="mb-2">+91 {order.shippingAddress.phone || 'N/A'}</p>
                                    <p className="mb-4">{order.shippingAddress.addressLine1}{order.shippingAddress.addressLine2 && `, ${order.shippingAddress.addressLine2}`}, {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.postalCode}</p>
                                    
                                    <div className={`inline-block px-3 py-1 text-[10px] uppercase tracking-widest font-bold border ${order.isDelivered ? 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800' : 'bg-gray-50 text-gray-600 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700'}`}>
                                        {order.isDelivered ? `Delivered: ${new Date(order.deliveredAt).toLocaleDateString()}` : 'Not Delivered Yet'}
                                    </div>
                                </div>
                            </div>

                            {/* Payment Details */}
                            <div className="bg-white dark:bg-[#1e1e1e] p-6 border border-gray-100 dark:border-gray-800">
                                <h2 className="text-sm font-serif text-[#1C1C1C] dark:text-white uppercase tracking-widest mb-4 flex items-center gap-2 pb-2 border-b border-gray-100 dark:border-gray-800">
                                    <FaCreditCard className="text-[#C59D5F]" /> Payment Information
                                </h2>
                                <div className="text-sm text-gray-600 dark:text-gray-400 font-light leading-relaxed">
                                    <p className="mb-4"><strong className="font-semibold text-[#1C1C1C] dark:text-gray-300">Method:</strong> {order.paymentMethod}</p>
                                    
                                    <div className={`inline-block px-3 py-1 text-[10px] uppercase tracking-widest font-bold border ${order.isPaid ? 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800' : 'bg-red-50 text-red-600 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800'}`}>
                                        {order.isPaid ? `Paid: ${new Date(order.paidAt).toLocaleDateString()}` : 'Payment Pending'}
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>

                    {/* Right Column: Order Summary & Actions */}
                    <div className="w-full lg:w-1/3">
                        <div className="sticky top-28 space-y-8">
                            
                            {/* Order Summary Block */}
                            <div className="bg-[#F8F9FA] dark:bg-[#1e1e1e] p-6 lg:p-8 border border-gray-100 dark:border-gray-800">
                                <h3 className="text-lg font-serif text-[#1C1C1C] dark:text-white uppercase tracking-widest mb-6 border-b border-gray-200 dark:border-gray-800 pb-4">
                                    Order Summary
                                </h3>

                                <div className="space-y-4 mb-6 text-sm border-b border-gray-200 dark:border-gray-800 pb-6">
                                    <div className="flex justify-between text-gray-600 dark:text-gray-400">
                                        <span>Merchandise</span>
                                        <span className="text-[#1C1C1C] dark:text-white">₹{order.itemsPrice}</span>
                                    </div>
                                    <div className="flex justify-between text-gray-600 dark:text-gray-400">
                                        <span>Shipping</span>
                                        <span className="text-[#1C1C1C] dark:text-white">
                                            {order.shippingPrice === '0.00' ? 'Free' : `₹${order.shippingPrice}`}
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-gray-600 dark:text-gray-400">
                                        <span>Tax</span>
                                        <span className="text-[#1C1C1C] dark:text-white">₹{order.taxPrice}</span>
                                    </div>
                                </div>

                                <div className="flex justify-between items-end mb-8">
                                    <span className="text-sm font-medium uppercase tracking-widest text-[#1C1C1C] dark:text-white">Total Amount</span>
                                    <span className="text-3xl font-serif text-[#C59D5F]">₹{order.totalPrice}</span>
                                </div>

                                {/* Payment Actions if not paid */}
                                {!order.isPaid && (
                                    <div className="mt-6 border-t border-[#1C1C1C] dark:border-gray-600 pt-6">
                                        {(loadingPay || loadingRazorpayCreate || loadingRazorpayVerify) && (
                                            <p className="text-center text-xs uppercase tracking-widest text-[#C59D5F] font-bold mb-4 animate-pulse">Initializing Secure Gateway...</p>
                                        )}

                                        {order.paymentMethod === 'PayPal' ? (
                                            loadingPayPal ? <p className="text-center text-xs">Loading PayPal...</p> : (
                                                <PayPalScriptProvider options={{ "client-id": paypal, currency: "INR" }}>
                                                    <PayPalButtons createOrder={createOrder} onApprove={onApprove} onError={onError} />
                                                </PayPalScriptProvider>
                                            )
                                        ) : order.paymentMethod === 'COD' ? (
                                            <div className="bg-[#FCF8F2] dark:bg-[#1A1813] border border-[#C59D5F] p-4 text-center">
                                                <p className="text-sm font-medium text-[#1C1C1C] dark:text-white mb-1">Cash on Delivery Pending</p>
                                                <p className="text-xs text-gray-600 dark:text-gray-400">Please pay ₹{order.totalPrice} to the courier agent.</p>
                                            </div>
                                        ) : (
                                            <button
                                                onClick={payWithRazorpay}
                                                disabled={loadingRazorpayKey || !razorpayKey}
                                                className="w-full bg-[#1C1C1C] dark:bg-white text-white dark:text-[#121212] py-4 uppercase tracking-widest text-sm font-semibold hover:bg-[#C59D5F] dark:hover:bg-[#C59D5F] dark:hover:text-white transition-colors disabled:opacity-50"
                                            >
                                                {loadingRazorpayKey ? 'Loading...' : 'Pay Securely via Razorpay'}
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Admin Controls */}
                            {userInfo && userInfo.isAdmin && !order.isDelivered && (
                                <motion.div 
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="bg-white dark:bg-[#1A1813] border border-blue-200 dark:border-[#C59D5F] p-6 relative overflow-hidden"
                                >
                                    <div className="absolute top-0 left-0 w-1 h-full bg-blue-500 dark:bg-[#C59D5F]"></div>
                                    
                                    <h3 className="text-sm font-serif text-blue-900 dark:text-[#C59D5F] uppercase tracking-widest mb-4 flex items-center gap-2">
                                        <FaUserShield /> Admin Dashboard
                                    </h3>

                                    <form onSubmit={handleStatusUpdate} className="space-y-4">
                                        <div>
                                            <label className="block text-xs uppercase tracking-widest font-semibold text-gray-500 mb-1">Change Status To</label>
                                            <select
                                                value={adminStatus}
                                                onChange={(e) => setAdminStatus(e.target.value)}
                                                className="w-full bg-gray-50 dark:bg-[#121212] border border-gray-200 dark:border-gray-700 text-[#1C1C1C] dark:text-white p-3 text-sm focus:outline-none focus:border-blue-500 dark:focus:border-[#C59D5F] transition-colors"
                                            >
                                                <option value="Confirmed">Confirmed</option>
                                                <option value="Packed">Packed</option>
                                                <option value="Shipped">Shipped</option>
                                                <option value="Out for Delivery">Out for Delivery</option>
                                                <option value="Delivered">Delivered</option>
                                                <option value="Cancelled">Cancelled</option>
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-xs uppercase tracking-widest font-semibold text-gray-500 mb-1">Location Details</label>
                                            <input
                                                type="text"
                                                placeholder="e.g. Sorting Center, Mumbai"
                                                value={adminLocation}
                                                onChange={(e) => setAdminLocation(e.target.value)}
                                                className="w-full bg-gray-50 dark:bg-[#121212] border border-gray-200 dark:border-gray-700 text-[#1C1C1C] dark:text-white p-3 text-sm focus:outline-none focus:border-blue-500 dark:focus:border-[#C59D5F] transition-colors"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs uppercase tracking-widest font-semibold text-gray-500 mb-1">Public Description</label>
                                            <textarea
                                                placeholder="e.g. Package arrived at final sorting center."
                                                value={adminDesc}
                                                onChange={(e) => setAdminDesc(e.target.value)}
                                                rows="2"
                                                className="w-full bg-gray-50 dark:bg-[#121212] border border-gray-200 dark:border-gray-700 text-[#1C1C1C] dark:text-white p-3 text-sm focus:outline-none focus:border-blue-500 dark:focus:border-[#C59D5F] transition-colors"
                                            />
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={loadingStatusUpdate}
                                            className="w-full bg-blue-600 dark:bg-[#C59D5F] text-white py-3 uppercase tracking-widest text-xs font-bold hover:bg-blue-700 dark:hover:bg-[#a6824a] transition-colors disabled:opacity-50 mt-2"
                                        >
                                            {loadingStatusUpdate ? 'Updating...' : 'Publish Update'}
                                        </button>
                                    </form>
                                </motion.div>
                            )}

                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default OrderScreen;
