import React, { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import { useLoginMutation } from '../slices/usersApiSlice';
import { setCredentials } from '../slices/authSlice';
import { setCartUser } from '../slices/cartSlice';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';

const LoginSchema = Yup.object().shape({
    email: Yup.string().email('Invalid email address').required('Email is required'),
    password: Yup.string().required('Password is required'),
});

const LoginScreen = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const [login, { isLoading }] = useLoginMutation();

    const { userInfo } = useSelector((state) => state.auth);

    const { search } = useLocation();
    const sp = new URLSearchParams(search);
    const redirect = sp.get('redirect') || '/';

    useEffect(() => {
        if (userInfo) {
            navigate(redirect);
        }
    }, [navigate, redirect, userInfo]);

    const submitHandler = async (values) => {
        try {
            const res = await login(values).unwrap();
            dispatch(setCredentials({ ...res }));
            dispatch(setCartUser(res._id));
            toast.success('Login successful');
            navigate(redirect);
        } catch (err) {
            toast.error(err?.data?.message || err.error || 'Login Failed');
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
                    <h1 className="text-3xl font-serif text-[#1C1C1C] dark:text-white uppercase tracking-widest mb-2">Welcome Back</h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400 font-light">Sign in to access your Dream Look account.</p>
                </div>

                <Formik
                    initialValues={{ email: '', password: '' }}
                    validationSchema={LoginSchema}
                    onSubmit={submitHandler}
                >
                    {({ isSubmitting, errors, touched, getFieldProps }) => (
                        <Form className="space-y-6">
                            
                            <div>
                                <label className="block text-xs uppercase tracking-widest font-semibold text-gray-500 mb-2">Email Address</label>
                                <input
                                    type="email"
                                    {...getFieldProps('email')}
                                    className={`w-full bg-transparent border-b ${touched.email && errors.email ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'} text-[#1C1C1C] dark:text-white px-0 py-2 text-sm focus:outline-none focus:border-[#C59D5F] transition-colors`}
                                    placeholder="Enter your email"
                                />
                                {touched.email && errors.email ? (
                                    <div className="text-red-500 text-xs mt-1">{errors.email}</div>
                                ) : null}
                            </div>

                            <div>
                                <div className="flex justify-between items-center mb-2">
                                    <label className="block text-xs uppercase tracking-widest font-semibold text-gray-500">Password</label>
                                    <Link to="/forgot-password" className="text-xs text-gray-400 hover:text-[#C59D5F] transition-colors underline">
                                        Forgot Password?
                                    </Link>
                                </div>
                                <input
                                    type="password"
                                    {...getFieldProps('password')}
                                    className={`w-full bg-transparent border-b ${touched.password && errors.password ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'} text-[#1C1C1C] dark:text-white px-0 py-2 text-sm focus:outline-none focus:border-[#C59D5F] transition-colors`}
                                    placeholder="Enter your password"
                                />
                                {touched.password && errors.password ? (
                                    <div className="text-red-500 text-xs mt-1">{errors.password}</div>
                                ) : null}
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading || isSubmitting}
                                className="w-full bg-[#1C1C1C] dark:bg-white text-white dark:text-[#121212] py-4 uppercase tracking-widest text-sm font-semibold hover:bg-[#C59D5F] dark:hover:bg-[#C59D5F] dark:hover:text-white transition-colors disabled:opacity-50 mt-4"
                            >
                                {isLoading || isSubmitting ? 'Signing in...' : 'Sign In'}
                            </button>
                        </Form>
                    )}
                </Formik>

                <div className="mt-8 text-center border-t border-gray-100 dark:border-gray-800 pt-6">
                    <p className="text-sm text-gray-500">
                        New to Dream Look?{' '}
                        <Link to={redirect ? `/register?redirect=${redirect}` : '/register'} className="text-[#1C1C1C] dark:text-white font-semibold hover:text-[#C59D5F] dark:hover:text-[#C59D5F] transition-colors uppercase tracking-wider text-xs ml-1">
                            Create Account
                        </Link>
                    </p>
                </div>
            </motion.div>
        </div>
    );
};

export default LoginScreen;
