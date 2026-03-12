import React from 'react';
import { Link } from 'react-router-dom';
import Product from '../components/Product';
import ProductCarousel from '../components/ProductCarousel';
import { useGetProductsQuery } from '../slices/productsApiSlice';
import { motion } from 'framer-motion';

const HomeScreen = () => {
    // Fetch latest products
    const { data, isLoading, error } = useGetProductsQuery({ keyword: '', pageNumber: 1 });

    const fadeIn = {
        hidden: { opacity: 0, y: 30 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } }
    };

    return (
        <div className="bg-white dark:bg-[#121212] min-h-screen pt-16">
            {/* Hero Section - Full Screen Parallax */}
            <div 
                className="relative h-screen w-full bg-cover bg-center bg-fixed flex items-center justify-center"
                style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=2070&auto=format&fit=crop")' }}
            >
                <div className="absolute inset-0 bg-black/40"></div>
                <motion.div 
                    initial="hidden"
                    animate="visible"
                    variants={fadeIn}
                    className="relative z-10 text-center text-white px-4 max-w-4xl"
                >
                    <h1 className="text-5xl md:text-7xl font-serif font-bold mb-6 tracking-wide uppercase">
                        Dream Look
                    </h1>
                    <p className="text-lg md:text-xl font-light mb-10 tracking-widest uppercase">
                        Men's Fashion Collection
                    </p>
                    <div className="flex flex-col sm:flex-row justify-center gap-4">
                        <Link 
                            to="/collection" 
                            className="bg-white text-[#1C1C1C] px-8 py-3 text-sm tracking-[0.2em] uppercase font-semibold hover:bg-[#C59D5F] hover:text-white transition-all duration-300"
                        >
                            Shop Now
                        </Link>
                        <Link 
                            to="/about" 
                            className="border border-white text-white px-8 py-3 text-sm tracking-[0.2em] uppercase font-semibold hover:bg-white hover:text-[#1C1C1C] transition-all duration-300"
                        >
                            Explore Collection
                        </Link>
                    </div>
                </motion.div>
            </div>

            {/* Featured Section */}
            <motion.div 
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                variants={fadeIn}
                className="py-16 bg-[#F8F9FA] dark:bg-[#1e1e1e]"
            >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center mb-10">
                    <h2 className="text-3xl font-serif text-[#0B132B] dark:text-white mb-2">Editor's Picks</h2>
                    <div className="w-16 h-0.5 bg-[#C59D5F] mx-auto"></div>
                </div>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <ProductCarousel />
                </div>
            </motion.div>

            {/* Latest Products Grid */}
            <div className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-end mb-10 border-b border-gray-200 dark:border-gray-800 pb-4">
                    <div>
                        <h2 className="text-3xl font-serif text-[#0B132B] dark:text-white">Latest Arrivals</h2>
                        <p className="text-gray-500 dark:text-gray-400 mt-2 text-sm uppercase tracking-wider">The newest additions to our collection</p>
                    </div>
                    <Link to="/collection" className="text-sm font-semibold tracking-wide uppercase hover:text-[#C59D5F] text-[#1C1C1C] dark:text-gray-300 transition-colors flex items-center gap-2">
                        View All <span className="textlg">&rarr;</span>
                    </Link>
                </div>

                {isLoading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                        {[1, 2, 3, 4].map(i => (
                            <div key={i} className="space-y-4">
                                <div className="skeleton h-[400px] w-full"></div>
                                <div className="skeleton h-4 w-3/4"></div>
                                <div className="skeleton h-4 w-1/4"></div>
                            </div>
                        ))}
                    </div>
                ) : error ? (
                    <div className="text-center text-red-500 py-10">{error?.data?.message || error.error}</div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
                        {data.products.slice(0, 4).map((product, index) => (
                            <motion.div 
                                key={product._id}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 }}
                            >
                                <Product product={product} />
                            </motion.div>
                        ))}
                    </div>
                )}
                
                <div className="mt-16 text-center">
                    <Link 
                        to="/collection"
                        className="inline-block border border-[#1C1C1C] dark:border-white text-[#1C1C1C] dark:text-white px-10 py-3 uppercase tracking-widest text-sm hover:bg-[#1C1C1C] hover:text-white dark:hover:bg-white dark:hover:text-[#121212] transition-colors duration-300"
                    >
                        Browse Full Collection
                    </Link>
                </div>
            </div>

            {/* Premium Features Section */}
            <div className="bg-[#0B132B] text-white py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
                    <motion.div 
                        initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeIn}
                        className="space-y-4"
                    >
                        <h3 className="text-xl font-serif text-[#C59D5F]">Premium Quality</h3>
                        <p className="text-sm text-gray-400 font-light leading-relaxed">
                            Crafted with the finest, ethically sourced materials to provide exceptional comfort and enduring style.
                        </p>
                    </motion.div>
                    <motion.div 
                        initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeIn}
                        className="space-y-4"
                    >
                        <h3 className="text-xl font-serif text-[#C59D5F]">Modern Aesthetics</h3>
                        <p className="text-sm text-gray-400 font-light leading-relaxed">
                            Contemporary and timeless designs that empower your confidence for any occasion.
                        </p>
                    </motion.div>
                    <motion.div 
                        initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeIn}
                        className="space-y-4"
                    >
                        <h3 className="text-xl font-serif text-[#C59D5F]">Global Delivery</h3>
                        <p className="text-sm text-gray-400 font-light leading-relaxed">
                            Complimentary luxury packaging with express worldwide shipping to your doorstep.
                        </p>
                    </motion.div>
                </div>
            </div>
        </div>
    );
};

export default HomeScreen;
