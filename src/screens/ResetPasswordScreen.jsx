import React, { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useResetPasswordMutation } from '../slices/usersApiSlice';
import { motion } from 'framer-motion';

const ResetPasswordScreen = () => {
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const navigate = useNavigate();
    const { token } = useParams();

    const [resetPassword, { isLoading }] = useResetPasswordMutation();

    const submitHandler = async (e) => {
        e.preventDefault();

        if (password !== confirmPassword) {
            toast.error('Passwords do not match');
            return;
        }

        if (password.length < 6) {
            toast.error('Password must be at least 6 characters');
            return;
        }

        try {
            const res = await resetPassword({ token, password }).unwrap();
            toast.success(res.message);

            // Wait briefly then redirect to login
            setTimeout(() => {
                navigate('/login');
            }, 2000);

        } catch (err) {
            toast.error(err?.data?.message || err.error || 'Password reset failed');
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
                        Enter a new password for your account below.
                    </p>
                </div>

                <form onSubmit={submitHandler} className="space-y-6">
                    <div>
                        <label className="block text-xs uppercase tracking-widest font-semibold text-gray-500 mb-2">New Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-transparent border-b border-gray-300 dark:border-gray-700 text-[#1C1C1C] dark:text-white px-0 py-2 text-sm focus:outline-none focus:border-[#C59D5F] transition-colors"
                            placeholder="Enter new password"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-xs uppercase tracking-widest font-semibold text-gray-500 mb-2">Confirm New Password</label>
                        <input
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="w-full bg-transparent border-b border-gray-300 dark:border-gray-700 text-[#1C1C1C] dark:text-white px-0 py-2 text-sm focus:outline-none focus:border-[#C59D5F] transition-colors"
                            placeholder="Confirm new password"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-[#1C1C1C] dark:bg-white text-white dark:text-[#121212] py-4 uppercase tracking-widest text-sm font-semibold hover:bg-[#C59D5F] dark:hover:bg-[#C59D5F] dark:hover:text-white transition-colors disabled:opacity-50 mt-4"
                    >
                        {isLoading ? 'Resetting...' : 'Reset Password'}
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

export default ResetPasswordScreen;
