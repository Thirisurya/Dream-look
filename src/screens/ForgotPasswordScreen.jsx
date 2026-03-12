import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useForgotPasswordMutation } from '../slices/usersApiSlice';
import { motion } from 'framer-motion';

const ForgotPasswordScreen = () => {
    const [email, setEmail] = useState('');
    const navigate = useNavigate();

    const [forgotPassword, { isLoading }] = useForgotPasswordMutation();

    const submitHandler = async (e) => {
        e.preventDefault();

        if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
            toast.error('Please enter a valid email address');
            return;
        }

        try {
            const res = await forgotPassword({ email }).unwrap();

            toast.success(res.message);

            // --- DEV BYPASS --- 
            // If the user hasn't set up actual EMAIL_PASS in their .env, backend will return the Token.
            // We use setTimeout to pretend they checked their email, then automatically teleport them over.
            if (res.resetToken) {
                setTimeout(() => {
                    navigate(`/reset-password/${res.resetToken}`);
                }, 1500);
            }

            setEmail('');
        } catch (err) {
            toast.error(err?.data?.message || err.error || 'Failed to send link');
        }
    };

    return (
        <div className="bg-[#F8F9FA] dark:bg-[#121212] min-h-[80vh] flex flex-col justify-center py-20 transition-colors duration-300">
            <motion.div 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="max-w-md w-full mx-auto bg-white dark:bg-[#1e1e1e] p-10 border border-gray-100 dark:border-gray-800 shadow-sm"
            >
                <div className="text-center mb-10">
                    <h1 className="text-3xl font-serif text-[#1C1C1C] dark:text-white uppercase tracking-widest mb-4">Reset Password</h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400 font-light leading-relaxed">
                        Enter your email address and we'll send you a link to reset your password.
                    </p>
                </div>

                <form onSubmit={submitHandler} className="space-y-8">
                    <div>
                        <label className="block text-xs uppercase tracking-widest font-semibold text-gray-500 mb-2">Email Address</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full bg-transparent border-b border-gray-300 dark:border-gray-700 text-[#1C1C1C] dark:text-white px-0 py-2 text-sm focus:outline-none focus:border-[#C59D5F] transition-colors"
                            placeholder="Enter your email"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-[#1C1C1C] dark:bg-white text-white dark:text-[#121212] py-4 uppercase tracking-widest text-sm font-semibold hover:bg-[#C59D5F] dark:hover:bg-[#C59D5F] dark:hover:text-white transition-colors disabled:opacity-50 mt-4"
                    >
                        {isLoading ? 'Sending...' : 'Send Reset Link'}
                    </button>
                </form>

                <div className="mt-8 text-center border-t border-gray-100 dark:border-gray-800 pt-6">
                    <p className="text-sm text-gray-500">
                        Remember your password?{' '}
                        <Link to="/login" className="text-[#1C1C1C] dark:text-white font-semibold hover:text-[#C59D5F] dark:hover:text-[#C59D5F] transition-colors uppercase tracking-wider text-xs ml-1">
                            Sign In
                        </Link>
                    </p>
                </div>
            </motion.div>
        </div>
    );
};

export default ForgotPasswordScreen;
