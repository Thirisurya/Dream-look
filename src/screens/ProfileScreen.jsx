import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { FaTimes, FaEdit, FaCheck, FaUser, FaBoxOpen } from 'react-icons/fa';
import { useProfileMutation } from '../slices/usersApiSlice';
import { useGetMyOrdersQuery } from '../slices/ordersApiSlice';
import { setCredentials } from '../slices/authSlice';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';

const ProfileSchema = Yup.object().shape({
    name: Yup.string().required('Name is required'),
    email: Yup.string().email('Invalid email').required('Email is required'),
    password: Yup.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: Yup.string().oneOf([Yup.ref('password'), null], 'Passwords must match'),
});

const ProfileScreen = () => {
    const [isEditing, setIsEditing] = useState(false);

    const dispatch = useDispatch();
    const { userInfo } = useSelector((state) => state.auth);

    const [updateProfile, { isLoading: loadingUpdateProfile }] = useProfileMutation();
    const { data: orders, isLoading: loadingOrders, error: errorOrders } = useGetMyOrdersQuery();

    const submitHandler = async (values) => {
        try {
            const res = await updateProfile({
                _id: userInfo._id,
                name: values.name,
                email: values.email,
                password: values.password,
            }).unwrap();
            dispatch(setCredentials({ ...res }));
            toast.success('Profile updated successfully');
            setIsEditing(false);
        } catch (err) {
            toast.error(err?.data?.message || err.error);
        }
    };

    const initialValues = {
        name: userInfo?.name || '',
        email: userInfo?.email || '',
        password: '',
        confirmPassword: '',
    };

    return (
        <div className="bg-white dark:bg-[#121212] min-h-screen pt-24 pb-20 transition-colors duration-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                
                <div className="mb-12 text-center">
                    <h1 className="text-4xl font-serif text-[#1C1C1C] dark:text-white uppercase tracking-widest mb-4">My Account</h1>
                    <div className="w-16 h-0.5 bg-[#C59D5F] mx-auto"></div>
                </div>

                <div className="flex flex-col lg:flex-row gap-12 lg:gap-16">
                    
                    {/* Left Column: Profile Details */}
                    <motion.div 
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="w-full lg:w-1/3 space-y-8"
                    >
                        <div className="bg-[#F8F9FA] dark:bg-[#1e1e1e] p-8 border border-gray-100 dark:border-gray-800 relative">
                            <div className="flex justify-between items-center mb-8 border-b border-gray-200 dark:border-gray-800 pb-4">
                                <h2 className="text-xl font-serif text-[#1C1C1C] dark:text-white uppercase tracking-widest flex items-center gap-3">
                                    <FaUser className="text-[#C59D5F]" /> Profile
                                </h2>
                                {!isEditing && (
                                    <button onClick={() => setIsEditing(true)} className="text-sm uppercase tracking-wider text-gray-500 hover:text-[#C59D5F] transition-colors flex items-center gap-1">
                                        <FaEdit /> Edit
                                    </button>
                                )}
                            </div>

                            {isEditing ? (
                                <Formik
                                    initialValues={initialValues}
                                    validationSchema={ProfileSchema}
                                    onSubmit={submitHandler}
                                    enableReinitialize
                                >
                                    {({ isSubmitting, resetForm }) => (
                                        <Form className="space-y-5">
                                            <div>
                                                <label className="block text-xs uppercase tracking-wider text-gray-500 mb-2">Name</label>
                                                <Field 
                                                    name="name" 
                                                    className="w-full bg-transparent border-b border-gray-300 dark:border-gray-700 py-2 focus:outline-none focus:border-[#C59D5F] dark:text-white transition-colors text-sm"
                                                    placeholder="Enter your name"
                                                />
                                                <ErrorMessage name="name" component="div" className="text-red-500 text-xs mt-1" />
                                            </div>
                                            
                                            <div>
                                                <label className="block text-xs uppercase tracking-wider text-gray-500 mb-2">Email Address</label>
                                                <Field 
                                                    type="email" 
                                                    name="email" 
                                                    className="w-full bg-transparent border-b border-gray-300 dark:border-gray-700 py-2 focus:outline-none focus:border-[#C59D5F] dark:text-white transition-colors text-sm"
                                                    placeholder="name@example.com"
                                                />
                                                <ErrorMessage name="email" component="div" className="text-red-500 text-xs mt-1" />
                                            </div>

                                            <div>
                                                <label className="block text-xs uppercase tracking-wider text-gray-500 mb-2">New Password <span className="text-gray-400 lowercase italic">(optional)</span></label>
                                                <Field 
                                                    type="password" 
                                                    name="password" 
                                                    className="w-full bg-transparent border-b border-gray-300 dark:border-gray-700 py-2 focus:outline-none focus:border-[#C59D5F] dark:text-white transition-colors text-sm"
                                                    placeholder="••••••••"
                                                />
                                                <ErrorMessage name="password" component="div" className="text-red-500 text-xs mt-1" />
                                            </div>

                                            <div>
                                                <label className="block text-xs uppercase tracking-wider text-gray-500 mb-2">Confirm New Password</label>
                                                <Field 
                                                    type="password" 
                                                    name="confirmPassword" 
                                                    className="w-full bg-transparent border-b border-gray-300 dark:border-gray-700 py-2 focus:outline-none focus:border-[#C59D5F] dark:text-white transition-colors text-sm"
                                                    placeholder="••••••••"
                                                />
                                                <ErrorMessage name="confirmPassword" component="div" className="text-red-500 text-xs mt-1" />
                                            </div>

                                            <div className="flex gap-4 pt-4">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setIsEditing(false);
                                                        resetForm();
                                                    }}
                                                    className="flex-1 border border-[#1C1C1C] dark:border-gray-600 text-[#1C1C1C] dark:text-gray-300 py-3 uppercase tracking-widest text-xs font-semibold hover:bg-[#1C1C1C] hover:text-white dark:hover:border-white transition-colors"
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    type="submit"
                                                    disabled={loadingUpdateProfile || isSubmitting}
                                                    className="flex-1 bg-[#1C1C1C] dark:bg-white text-white dark:text-[#121212] py-3 uppercase tracking-widest text-xs font-semibold hover:bg-[#C59D5F] dark:hover:bg-[#C59D5F] dark:hover:text-white transition-colors disabled:opacity-50"
                                                >
                                                    {loadingUpdateProfile ? 'Saving...' : 'Save Changes'}
                                                </button>
                                            </div>
                                        </Form>
                                    )}
                                </Formik>
                            ) : (
                                <div className="space-y-6">
                                    <div>
                                        <label className="block text-xs uppercase tracking-wider text-gray-500 mb-1">Name</label>
                                        <p className="text-lg text-[#1C1C1C] dark:text-white font-medium">{userInfo?.name}</p>
                                    </div>
                                    <div>
                                        <label className="block text-xs uppercase tracking-wider text-gray-500 mb-1">Email</label>
                                        <p className="text-lg text-[#1C1C1C] dark:text-white font-medium">{userInfo?.email}</p>
                                    </div>
                                    <div>
                                        <label className="block text-xs uppercase tracking-wider text-gray-500 mb-1">Password</label>
                                        <p className="text-lg text-[#1C1C1C] dark:text-white font-medium">••••••••</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </motion.div>

                    {/* Right Column: Order History */}
                    <motion.div 
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="w-full lg:w-2/3"
                    >
                        <h2 className="text-2xl font-serif text-[#1C1C1C] dark:text-white uppercase tracking-widest mb-8 flex items-center gap-3">
                            <FaBoxOpen className="text-[#C59D5F]" /> Order History
                        </h2>

                        {loadingOrders ? (
                            <div className="space-y-4">
                                {[1, 2, 3].map(i => (
                                    <div key={i} className="h-20 skeleton w-full"></div>
                                ))}
                            </div>
                        ) : errorOrders ? (
                            <div className="p-4 bg-red-50 text-red-500 border border-red-200 text-sm">
                                {errorOrders?.data?.message || errorOrders.error}
                            </div>
                        ) : orders.length === 0 ? (
                            <div className="bg-[#F8F9FA] dark:bg-[#1e1e1e] p-8 text-center border border-gray-100 dark:border-gray-800">
                                <p className="text-gray-500 font-light mb-6">You haven't placed any orders yet.</p>
                                <Link to="/collection" className="inline-block bg-[#1C1C1C] dark:bg-white text-white dark:text-[#121212] px-8 py-3 uppercase tracking-widest text-xs font-semibold hover:bg-[#C59D5F] dark:hover:bg-[#C59D5F] dark:hover:text-white transition-colors">
                                    Start Shopping
                                </Link>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="border-b border-gray-200 dark:border-gray-800 text-xs uppercase tracking-wider text-gray-500 bg-[#F8F9FA] dark:bg-transparent">
                                            <th className="py-4 px-4 font-semibold">Order ID</th>
                                            <th className="py-4 px-4 font-semibold">Date</th>
                                            <th className="py-4 px-4 font-semibold">Total</th>
                                            <th className="py-4 px-4 font-semibold">Payment</th>
                                            <th className="py-4 px-4 font-semibold">Status</th>
                                            <th className="py-4 px-4 font-semibold text-right">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                        {orders.map((order) => (
                                            <tr key={order._id} className="text-sm hover:bg-gray-50 dark:hover:bg-[#1a1a1a] transition-colors">
                                                <td className="py-4 px-4 text-gray-600 dark:text-gray-400 font-mono text-xs">#{order._id.substring(0, 8)}</td>
                                                <td className="py-4 px-4 text-[#1C1C1C] dark:text-gray-300">{order.createdAt.substring(0, 10)}</td>
                                                <td className="py-4 px-4 text-[#1C1C1C] dark:text-white font-medium">₹{order.totalPrice}</td>
                                                <td className="py-4 px-4">
                                                    {order.isPaid ? (
                                                        <span className="inline-flex items-center gap-1 text-green-600 text-xs font-semibold px-2 py-1 bg-green-50 dark:bg-green-900/20 rounded-sm">
                                                            <FaCheck size={10} /> Paid
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1 text-red-500 text-xs font-semibold px-2 py-1 bg-red-50 dark:bg-red-900/20 rounded-sm">
                                                            <FaTimes size={10} /> Unpaid
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="py-4 px-4">
                                                    {order.isDelivered ? (
                                                        <span className="inline-flex items-center gap-1 text-green-600 text-xs font-semibold px-2 py-1 bg-green-50 dark:bg-green-900/20 rounded-sm">
                                                            <FaCheck size={10} /> Delivered
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1 text-yellow-600 text-xs font-semibold px-2 py-1 bg-yellow-50 dark:bg-yellow-900/20 rounded-sm">
                                                            Pending
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="py-4 px-4 text-right">
                                                    <Link to={`/order/${order._id}`} className="inline-block border border-[#C59D5F] text-[#C59D5F] px-4 py-1.5 text-xs font-semibold uppercase tracking-wider hover:bg-[#C59D5F] hover:text-white transition-colors">
                                                        Details
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </motion.div>
                </div>
            </div>
        </div>
    );
};

export default ProfileScreen;
