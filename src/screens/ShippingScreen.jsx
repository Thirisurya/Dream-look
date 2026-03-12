import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import CheckoutSteps from '../components/CheckoutSteps';
import { saveShippingAddress } from '../slices/cartSlice';
import { checkServiceability, calculateDeliveryDate } from '../utils/pincodeValidator';
import {
    useGetAddressesQuery,
    useAddAddressMutation,
    useSetDefaultAddressMutation,
    useDeleteAddressMutation
} from '../slices/usersApiSlice';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import { FaPlus, FaCheck, FaTrash, FaMapMarkerAlt, FaTruck, FaMapPin } from 'react-icons/fa';

const FreeShippingProgress = ({ cartTotal }) => {
    const threshold = 599; // ₹599 requirement for free shipping
    const percentage = Math.min((cartTotal / threshold) * 100, 100);
    const remaining = threshold - cartTotal;

    return (
        <div className="bg-[#F8F9FA] dark:bg-[#1e1e1e] p-6 text-center border border-gray-100 dark:border-gray-800 mb-8 w-full max-w-4xl mx-auto">
            {remaining > 0 ? (
                <p className="text-sm font-medium text-[#1C1C1C] dark:text-gray-300 uppercase tracking-widest mb-3">
                    Add <span className="text-[#C59D5F] font-bold">₹{remaining.toFixed(2)}</span> more to your cart for Complimentary Standard Shipping
                </p>
            ) : (
                <p className="text-sm font-bold text-green-600 dark:text-green-500 uppercase tracking-widest mb-3">
                    COMPLIMENTARY STANDARD SHIPPING UNLOCKED
                </p>
            )}
            <div className="w-full h-1 bg-gray-200 dark:bg-gray-800 mt-2 overflow-hidden">
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 1, ease: 'easeOut' }}
                    className={`h-full ${percentage >= 100 ? 'bg-green-600' : 'bg-[#1C1C1C] dark:bg-white'}`}
                ></motion.div>
            </div>
        </div>
    );
};

const ShippingScreen = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const cart = useSelector((state) => state.cart);
    const { userInfo } = useSelector((state) => state.auth);

    const { data: addresses, isLoading, refetch } = useGetAddressesQuery();
    const [addAddress, { isLoading: isAdding }] = useAddAddressMutation();
    const [setDefault] = useSetDefaultAddressMutation();
    const [deleteAddress] = useDeleteAddressMutation();

    const [selectedAddressId, setSelectedAddressId] = useState('');
    const [showAddressForm, setShowAddressForm] = useState(false);
    const [shippingMethod, setShippingMethod] = useState('Standard');
    const [serviceStatus, setServiceStatus] = useState(null);

    // Form State
    const [formData, setFormData] = useState({
        label: 'Home',
        fullName: userInfo?.name || '',
        phone: '',
        addressLine1: '',
        addressLine2: '',
        city: '',
        state: '',
        postalCode: '',
        country: 'India',
        isDefault: false
    });

    useEffect(() => {
        if (!userInfo) {
            navigate('/login?redirect=/shipping');
        }
        refetch();
    }, [userInfo, navigate, refetch]);

    useEffect(() => {
        if (addresses && addresses.length > 0) {
            const defaultAddr = addresses.find(a => a.isDefault) || addresses[0];
            setSelectedAddressId(defaultAddr._id);
            validatePincode(defaultAddr.postalCode);
            setShowAddressForm(false);
        } else {
            setShowAddressForm(true);
        }
    }, [addresses]);

    const validatePincode = (pincode) => {
        if (pincode && pincode.length >= 6) {
            const result = checkServiceability(pincode);
            setServiceStatus(result);
        }
    };

    const handleAddressSelect = (addr) => {
        setSelectedAddressId(addr._id);
        validatePincode(addr.postalCode);
    };

    const handleSetDefault = async (id, e) => {
        e.stopPropagation();
        try {
            await setDefault(id).unwrap();
            toast.success('Default address updated');
        } catch (err) {
            toast.error(err?.data?.message || err.error);
        }
    };

    const handleDelete = async (id, e) => {
        e.stopPropagation();
        if (window.confirm('Are you sure you want to delete this address?')) {
            try {
                await deleteAddress(id).unwrap();
                toast.success('Address deleted');
                if (selectedAddressId === id) {
                    setSelectedAddressId('');
                    setServiceStatus(null);
                }
            } catch (err) {
                toast.error(err?.data?.message || err.error);
            }
        }
    };

    const handleAddAddress = async (e) => {
        e.preventDefault();
        try {
            await addAddress(formData).unwrap();
            toast.success('Address added successfully');
            setShowAddressForm(false);
            setFormData({ ...formData, phone: '', addressLine1: '', addressLine2: '', city: '', state: '', postalCode: '' });
        } catch (err) {
            toast.error(err?.data?.message || err.error);
        }
    };

    const submitHandler = (e) => {
        e.preventDefault();

        if (!selectedAddressId) {
            toast.error('Please select a shipping address');
            return;
        }

        if (serviceStatus?.status === 'Unserviceable') {
            toast.error('Cannot deliver to this pincode. Please select another address.');
            return;
        }

        const selectedAddr = addresses.find(a => a._id === selectedAddressId);

        dispatch(saveShippingAddress({
            ...selectedAddr,
            shippingMethod,
            estimatedDays: serviceStatus?.estimatedDays,
            codAvailable: serviceStatus?.codAvailable
        }));

        navigate('/payment');
    };

    return (
        <div className="bg-white dark:bg-[#121212] min-h-screen pt-24 pb-20 transition-colors duration-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                
                <div className="mb-10 text-center flex flex-col items-center">
                    <CheckoutSteps step1 step2 />
                    <h1 className="text-3xl mt-8 font-serif text-[#1C1C1C] dark:text-white uppercase tracking-widest mb-2">Shipping Information</h1>
                    <div className="w-16 h-0.5 bg-[#C59D5F] mx-auto mb-6"></div>
                </div>

                <FreeShippingProgress cartTotal={cart.itemsPrice} />

                <div className="flex flex-col lg:flex-row gap-12 lg:gap-16">
                    
                    {/* Left Column: Addresses */}
                    <div className="w-full lg:w-2/3">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-lg font-serif text-[#1C1C1C] dark:text-white uppercase tracking-widest flex items-center gap-2">
                                <FaMapMarkerAlt className="text-[#C59D5F]" /> Destination
                            </h2>
                            {addresses && addresses.length > 0 && !showAddressForm && (
                                <button
                                    onClick={() => setShowAddressForm(true)}
                                    className="text-xs font-semibold uppercase tracking-widest text-[#1C1C1C] dark:text-white border border-[#1C1C1C] dark:border-white px-4 py-2 hover:bg-[#1C1C1C] hover:text-white dark:hover:bg-white dark:hover:text-[#121212] transition-colors flex items-center gap-2"
                                >
                                    <FaPlus size={10} /> Add New Address
                                </button>
                            )}
                            {showAddressForm && addresses && addresses.length > 0 && (
                                <button
                                    onClick={() => setShowAddressForm(false)}
                                    className="text-xs uppercase tracking-widest text-gray-500 hover:text-[#1C1C1C] dark:hover:text-white transition-colors"
                                >
                                    Cancel
                                </button>
                            )}
                        </div>

                        {isLoading ? (
                            <div className="space-y-4">
                                {[1, 2].map(i => <div key={i} className="h-40 skeleton w-full"></div>)}
                            </div>
                        ) : showAddressForm ? (
                            <motion.div 
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="bg-[#F8F9FA] dark:bg-[#1e1e1e] p-8 border border-gray-100 dark:border-gray-800"
                            >
                                <h3 className="text-sm font-bold uppercase tracking-widest mb-6 text-[#1C1C1C] dark:text-white border-b border-gray-200 dark:border-gray-800 pb-2">New Address Details</h3>
                                <form onSubmit={handleAddAddress} className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-[10px] uppercase tracking-widest text-gray-500 mb-2">Full Name</label>
                                            <input type="text" value={formData.fullName} onChange={(e) => setFormData({ ...formData, fullName: e.target.value })} required className="w-full bg-transparent border-b border-gray-300 dark:border-gray-700 py-2 focus:outline-none focus:border-[#1C1C1C] dark:focus:border-[#C59D5F] dark:text-white text-sm transition-colors" placeholder="First Last" />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] uppercase tracking-widest text-gray-500 mb-2">Mobile Number</label>
                                            <input type="tel" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} required pattern="^[6-9]\d{9}$" title="Valid Indian Mobile Number starting with 6-9" className="w-full bg-transparent border-b border-gray-300 dark:border-gray-700 py-2 focus:outline-none focus:border-[#1C1C1C] dark:focus:border-[#C59D5F] dark:text-white text-sm transition-colors" placeholder="10 Digits" />
                                        </div>
                                    </div>
                                    
                                    <div>
                                        <label className="block text-[10px] uppercase tracking-widest text-gray-500 mb-2">Address Line 1</label>
                                        <input type="text" value={formData.addressLine1} onChange={(e) => setFormData({ ...formData, addressLine1: e.target.value })} required className="w-full bg-transparent border-b border-gray-300 dark:border-gray-700 py-2 focus:outline-none focus:border-[#1C1C1C] dark:focus:border-[#C59D5F] dark:text-white text-sm transition-colors" placeholder="Street Address" />
                                    </div>
                                    
                                    <div>
                                        <label className="block text-[10px] uppercase tracking-widest text-gray-500 mb-2">Address Line 2 (Optional)</label>
                                        <input type="text" value={formData.addressLine2} onChange={(e) => setFormData({ ...formData, addressLine2: e.target.value })} className="w-full bg-transparent border-b border-gray-300 dark:border-gray-700 py-2 focus:outline-none focus:border-[#1C1C1C] dark:focus:border-[#C59D5F] dark:text-white text-sm transition-colors" placeholder="Apartment, Suite, Unit, etc." />
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        <div>
                                            <label className="block text-[10px] uppercase tracking-widest text-gray-500 mb-2">City</label>
                                            <input type="text" value={formData.city} onChange={(e) => setFormData({ ...formData, city: e.target.value })} required className="w-full bg-transparent border-b border-gray-300 dark:border-gray-700 py-2 focus:outline-none focus:border-[#1C1C1C] dark:focus:border-[#C59D5F] dark:text-white text-sm transition-colors" placeholder="City" />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] uppercase tracking-widest text-gray-500 mb-2">State</label>
                                            <input type="text" value={formData.state} onChange={(e) => setFormData({ ...formData, state: e.target.value })} required className="w-full bg-transparent border-b border-gray-300 dark:border-gray-700 py-2 focus:outline-none focus:border-[#1C1C1C] dark:focus:border-[#C59D5F] dark:text-white text-sm transition-colors" placeholder="State" />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] uppercase tracking-widest text-gray-500 mb-2">Pincode</label>
                                            <input type="text" value={formData.postalCode} onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })} required className="w-full bg-transparent border-b border-gray-300 dark:border-gray-700 py-2 focus:outline-none focus:border-[#1C1C1C] dark:focus:border-[#C59D5F] dark:text-white text-sm transition-colors" placeholder="6-digit PIN" />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-[10px] uppercase tracking-widest text-gray-500 mb-3">Address Type</label>
                                        <div className="flex gap-4">
                                            {['Home', 'Work', 'Other'].map(type => (
                                                <label key={type} className="flex items-center gap-2 cursor-pointer group">
                                                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${formData.label === type ? 'border-[#C59D5F]' : 'border-gray-400 group-hover:border-gray-600 dark:border-gray-600 dark:group-hover:border-gray-400'}`}>
                                                        {formData.label === type && <div className="w-2 h-2 rounded-full bg-[#C59D5F]"></div>}
                                                    </div>
                                                    <span className={`text-sm ${formData.label === type ? 'text-[#C59D5F] font-semibold' : 'text-gray-600 dark:text-gray-400'}`}>{type}</span>
                                                    <input type="radio" className="hidden" name="labelType" checked={formData.label === type} onChange={() => setFormData({ ...formData, label: type })} />
                                                </label>
                                            ))}
                                        </div>
                                    </div>

                                    <button 
                                        type="submit" 
                                        disabled={isAdding}
                                        className="w-full bg-[#1C1C1C] dark:bg-white text-white dark:text-[#121212] py-4 uppercase tracking-widest text-xs font-semibold hover:bg-[#C59D5F] dark:hover:bg-[#C59D5F] dark:hover:text-white transition-colors disabled:opacity-50 mt-4"
                                    >
                                        {isAdding ? 'Saving...' : 'Save & Continue'}
                                    </button>
                                </form>
                            </motion.div>
                        ) : (
                            <div className="space-y-4">
                                {addresses.map(addr => (
                                    <div
                                        key={addr._id}
                                        onClick={() => handleAddressSelect(addr)}
                                        className={`relative p-6 border transition-all cursor-pointer ${
                                            selectedAddressId === addr._id 
                                                ? 'border-[#C59D5F] bg-[#FCF8F2] dark:bg-[#1C1812]' 
                                                : 'border-gray-200 dark:border-gray-800 hover:border-gray-400 dark:hover:border-gray-600'
                                        }`}
                                    >
                                        {selectedAddressId === addr._id && (
                                            <div className="absolute top-0 right-0 w-0 h-0 border-t-[30px] border-l-[30px] border-t-[#C59D5F] border-l-transparent">
                                                <FaCheck className="absolute -top-[25px] -left-[14px] text-white text-[10px]" />
                                            </div>
                                        )}
                                        
                                        <div className="flex justify-between items-start mb-2">
                                            <div className="flex items-center gap-3">
                                                <h3 className="font-semibold text-[#1C1C1C] dark:text-white uppercase tracking-wider text-sm">{addr.fullName}</h3>
                                                <span className="bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 text-[10px] px-2 py-0.5 rounded-sm uppercase tracking-widest">{addr.label}</span>
                                                {addr.isDefault && <span className="bg-[#1C1C1C] dark:bg-white text-white dark:text-[#1C1C1C] text-[10px] px-2 py-0.5 rounded-sm uppercase tracking-widest">Default</span>}
                                            </div>
                                        </div>
                                        
                                        <div className="text-sm text-gray-600 dark:text-gray-400 space-y-1 font-light leading-relaxed mb-4">
                                            <p>{addr.addressLine1}{addr.addressLine2 && `, ${addr.addressLine2}`}</p>
                                            <p>{addr.city}, {addr.state} - <span className="font-medium text-[#1C1C1C] dark:text-gray-300">{addr.postalCode}</span></p>
                                            <p className="pt-1">Mo: +91 {addr.phone}</p>
                                        </div>

                                        <div className="flex gap-4 border-t border-gray-100 dark:border-gray-800 pt-3">
                                            {!addr.isDefault && (
                                                <button onClick={(e) => handleSetDefault(addr._id, e)} className="text-[10px] uppercase tracking-widest font-semibold text-[#C59D5F] hover:underline">
                                                    Set as Default
                                                </button>
                                            )}
                                            <button onClick={(e) => handleDelete(addr._id, e)} className="text-[10px] uppercase tracking-widest font-semibold text-gray-400 hover:text-red-500 transition-colors">
                                                <FaTrash className="inline mr-1" /> Remove
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Right Column: Delivery Options (Sticky) */}
                    <div className="w-full lg:w-1/3">
                        <div className="sticky top-28 space-y-8">
                            
                            <div className="bg-[#F8F9FA] dark:bg-[#1e1e1e] p-6 lg:p-8">
                                <h3 className="text-lg font-serif text-[#1C1C1C] dark:text-white uppercase tracking-widest mb-6 border-b border-gray-200 dark:border-gray-800 pb-4 flex items-center gap-2">
                                    <FaTruck className="text-[#C59D5F]" /> Delivery Speed
                                </h3>

                                {!selectedAddressId ? (
                                    <p className="text-sm text-gray-500 font-light italic">Please select or add a destination address first.</p>
                                ) : !serviceStatus ? (
                                    <p className="text-sm text-gray-500 font-light italic">Verifying address...</p>
                                ) : serviceStatus.status === 'Unserviceable' ? (
                                    <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-4 text-sm font-medium flex items-start gap-2 border border-red-200 dark:border-red-800">
                                        <FaMapPin className="mt-0.5" />
                                        <span>Unfortunately, we do not currently deliver to this Pincode. Please select a different address.</span>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-2 text-xs font-semibold text-green-600 uppercase tracking-widest mb-4">
                                            <FaCheck /> Deliverable Location
                                        </div>

                                        {!serviceStatus.codAvailable && (
                                            <div className="bg-yellow-50 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-500 p-3 text-xs mb-4">
                                                * Cash on Delivery is not available for this pincode.
                                            </div>
                                        )}

                                        <label className={`block border cursor-pointer transition-colors p-4 relative ${shippingMethod === 'Standard' ? 'border-[#C59D5F] bg-[#FCF8F2] dark:bg-[#1C1812]' : 'border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700'}`}>
                                            <div className="flex justify-between items-start">
                                                <div className="flex items-start gap-3">
                                                    <div className={`mt-1 w-4 h-4 rounded-full border flex-shrink-0 flex items-center justify-center ${shippingMethod === 'Standard' ? 'border-[#C59D5F]' : 'border-gray-400 dark:border-gray-600'}`}>
                                                        {shippingMethod === 'Standard' && <div className="w-2 h-2 rounded-full bg-[#C59D5F]"></div>}
                                                    </div>
                                                    <div>
                                                        <h4 className="font-semibold text-[#1C1C1C] dark:text-white text-sm uppercase tracking-wider mb-1">Standard</h4>
                                                        <p className="text-xs text-gray-500">ETA: <span className="text-[#1C1C1C] dark:text-gray-300 font-medium">{calculateDeliveryDate('Standard', serviceStatus.estimatedDays)}</span></p>
                                                    </div>
                                                </div>
                                                <span className="font-semibold text-[#1C1C1C] dark:text-white text-sm">
                                                    {cart.itemsPrice > 599 ? 'COMPLIMENTARY' : '+₹40'}
                                                </span>
                                            </div>
                                            <input type="radio" className="hidden" name="speed" checked={shippingMethod === 'Standard'} onChange={() => setShippingMethod('Standard')} />
                                        </label>

                                        <label className={`block border cursor-pointer transition-colors p-4 relative ${shippingMethod === 'Express' ? 'border-[#C59D5F] bg-[#FCF8F2] dark:bg-[#1C1812]' : 'border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700'}`}>
                                            <div className="flex justify-between items-start">
                                                <div className="flex items-start gap-3">
                                                    <div className={`mt-1 w-4 h-4 rounded-full border flex-shrink-0 flex items-center justify-center ${shippingMethod === 'Express' ? 'border-[#C59D5F]' : 'border-gray-400 dark:border-gray-600'}`}>
                                                        {shippingMethod === 'Express' && <div className="w-2 h-2 rounded-full bg-[#C59D5F]"></div>}
                                                    </div>
                                                    <div>
                                                        <h4 className="font-semibold text-[#1C1C1C] dark:text-white text-sm uppercase tracking-wider mb-1">Express</h4>
                                                        <p className="text-xs text-gray-500">ETA: <span className="text-[#1C1C1C] dark:text-gray-300 font-medium">{calculateDeliveryDate('Express', serviceStatus.estimatedDays)}</span></p>
                                                    </div>
                                                </div>
                                                <span className="font-semibold text-[#1C1C1C] dark:text-white text-sm">+₹100</span>
                                            </div>
                                            <input type="radio" className="hidden" name="speed" checked={shippingMethod === 'Express'} onChange={() => setShippingMethod('Express')} />
                                        </label>
                                        
                                        <label className={`block border cursor-pointer transition-colors p-4 relative ${shippingMethod === 'Same Day' ? 'border-[#C59D5F] bg-[#FCF8F2] dark:bg-[#1C1812]' : 'border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700'}`}>
                                            <div className="flex justify-between items-start">
                                                <div className="flex items-start gap-3">
                                                    <div className={`mt-1 w-4 h-4 rounded-full border flex-shrink-0 flex items-center justify-center ${shippingMethod === 'Same Day' ? 'border-[#C59D5F]' : 'border-gray-400 dark:border-gray-600'}`}>
                                                        {shippingMethod === 'Same Day' && <div className="w-2 h-2 rounded-full bg-[#C59D5F]"></div>}
                                                    </div>
                                                    <div>
                                                        <h4 className="font-semibold text-[#1C1C1C] dark:text-white text-sm uppercase tracking-wider mb-1">Same Day Velocity</h4>
                                                        <p className="text-[10px] text-[#C59D5F] font-bold uppercase tracking-wider">Order pre-11 AM</p>
                                                    </div>
                                                </div>
                                                <span className="font-semibold text-[#1C1C1C] dark:text-white text-sm">+₹250</span>
                                            </div>
                                            <input type="radio" className="hidden" name="speed" checked={shippingMethod === 'Same Day'} onChange={() => setShippingMethod('Same Day')} />
                                        </label>

                                    </div>
                                )}
                            </div>

                            <button 
                                onClick={submitHandler} 
                                disabled={!selectedAddressId || serviceStatus?.status === 'Unserviceable'}
                                className="w-full bg-[#1C1C1C] dark:bg-white text-white dark:text-[#121212] py-4 uppercase tracking-widest text-sm font-semibold hover:bg-[#C59D5F] dark:hover:bg-[#C59D5F] dark:hover:text-white transition-colors disabled:opacity-50"
                            >
                                Proceed to Payment
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ShippingScreen;
