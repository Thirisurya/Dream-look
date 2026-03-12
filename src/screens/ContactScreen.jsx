import React from 'react';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';

const ContactSchema = Yup.object().shape({
    name: Yup.string().required('Name is required'),
    email: Yup.string().email('Invalid email').required('Email is required'),
    message: Yup.string().required('Message is required'),
});

const ContactScreen = () => {
    const submitHandler = (values, { resetForm, setSubmitting }) => {
        // Mock submission
        setTimeout(() => {
            toast.success('Message sent successfully! We will get back to you soon.');
            resetForm();
            setSubmitting(false);
        }, 1000);
    };

    return (
        <div className="bg-[#F8F9FA] dark:bg-[#121212] min-h-[85vh] flex flex-col justify-center py-20 transition-colors duration-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex flex-col md:flex-row gap-16 lg:gap-24 items-center">
                
                {/* Left Side: Text / Info */}
                <motion.div 
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6 }}
                    className="w-full md:w-1/2 space-y-8"
                >
                    <div>
                        <h1 className="text-4xl md:text-5xl font-serif text-[#1C1C1C] dark:text-white uppercase tracking-widest mb-6">Contact Us</h1>
                        <div className="w-16 h-0.5 bg-[#C59D5F] mb-6"></div>
                        <p className="text-lg text-gray-600 dark:text-gray-300 font-light leading-relaxed">
                            Have an inquiry regarding our collections or your recent order? We invite you to contact our 
                            client advisors. We endeavor to respond to all inquiries within 24 hours.
                        </p>
                    </div>

                    <div className="space-y-4 pt-4 border-t border-gray-200 dark:border-gray-800">
                        <div>
                            <h3 className="text-xs uppercase tracking-widest text-gray-400 font-semibold mb-1">Address</h3>
                            <p className="text-[#1C1C1C] dark:text-white text-sm leading-relaxed">
                                204, Uzhavu Vanika Valakam, Anna Nagar,<br />
                                Kangeyam Main Road, Arachalur,<br />
                                Erode - 638101, Tamil Nadu, India
                            </p>
                        </div>
                        <div>
                            <h3 className="text-xs uppercase tracking-widest text-gray-400 font-semibold mb-1">Phone</h3>
                            <a href="tel:+919965088654" className="text-[#1C1C1C] dark:text-white hover:text-[#C59D5F] transition-colors">+91 99650 88654</a>
                        </div>
                        <div>
                            <h3 className="text-xs uppercase tracking-widest text-gray-400 font-semibold mb-1">Email</h3>
                            <a href="mailto:dreamlook@gmail.com" className="text-[#1C1C1C] dark:text-white hover:text-[#C59D5F] transition-colors">dreamlook@gmail.com</a>
                        </div>
                        <div>
                            <h3 className="text-xs uppercase tracking-widest text-gray-400 font-semibold mb-1">GSTIN</h3>
                            <span className="text-[#1C1C1C] dark:text-white text-sm font-medium">33AANFD7179A1ZH</span>
                        </div>
                    </div>
                </motion.div>

                {/* Right Side: Form */}
                <motion.div 
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                    className="w-full md:w-1/2 bg-white dark:bg-[#1e1e1e] p-8 md:p-12 shadow-sm border border-gray-100 dark:border-gray-800"
                >
                    <h2 className="text-2xl font-serif text-[#1C1C1C] dark:text-white uppercase tracking-widest mb-8">Send a Message</h2>
                    
                    <Formik
                        initialValues={{ name: '', email: '', message: '' }}
                        validationSchema={ContactSchema}
                        onSubmit={submitHandler}
                    >
                        {({ isSubmitting, errors, touched, getFieldProps }) => (
                            <Form className="space-y-8">
                                <div>
                                    <label className="block text-xs uppercase tracking-widest font-semibold text-gray-500 mb-2">Full Name</label>
                                    <input
                                        type="text"
                                        {...getFieldProps('name')}
                                        className={`w-full bg-transparent border-b ${touched.name && errors.name ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'} text-[#1C1C1C] dark:text-white px-0 py-2 text-sm focus:outline-none focus:border-[#C59D5F] transition-colors`}
                                        placeholder="Your name"
                                    />
                                    {touched.name && errors.name ? (
                                        <div className="text-red-500 text-xs mt-1">{errors.name}</div>
                                    ) : null}
                                </div>
                                
                                <div>
                                    <label className="block text-xs uppercase tracking-widest font-semibold text-gray-500 mb-2">Email Address</label>
                                    <input
                                        type="email"
                                        {...getFieldProps('email')}
                                        className={`w-full bg-transparent border-b ${touched.email && errors.email ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'} text-[#1C1C1C] dark:text-white px-0 py-2 text-sm focus:outline-none focus:border-[#C59D5F] transition-colors`}
                                        placeholder="Your email address"
                                    />
                                    {touched.email && errors.email ? (
                                        <div className="text-red-500 text-xs mt-1">{errors.email}</div>
                                    ) : null}
                                </div>

                                <div>
                                    <label className="block text-xs uppercase tracking-widest font-semibold text-gray-500 mb-2">Message</label>
                                    <textarea
                                        rows="4"
                                        {...getFieldProps('message')}
                                        className={`w-full bg-transparent border-b ${touched.message && errors.message ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'} text-[#1C1C1C] dark:text-white px-0 py-2 text-sm focus:outline-none focus:border-[#C59D5F] transition-colors resize-none`}
                                        placeholder="How can we assist you?"
                                    />
                                    {touched.message && errors.message ? (
                                        <div className="text-red-500 text-xs mt-1">{errors.message}</div>
                                    ) : null}
                                </div>

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full bg-[#1C1C1C] dark:bg-white text-white dark:text-[#121212] py-4 uppercase tracking-widest text-sm font-semibold hover:bg-[#C59D5F] dark:hover:bg-[#C59D5F] dark:hover:text-white transition-colors disabled:opacity-50 mt-4"
                                >
                                    {isSubmitting ? 'Sending...' : 'Send Message'}
                                </button>
                            </Form>
                        )}
                    </Formik>
                </motion.div>

            </div>
        </div>
    );
};

export default ContactScreen;
