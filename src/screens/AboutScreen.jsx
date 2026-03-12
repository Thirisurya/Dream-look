import React from 'react';
import Meta from '../components/Meta';
import { motion } from 'framer-motion';

const AboutScreen = () => {
    return (
        <div className="bg-white dark:bg-[#121212] min-h-screen pt-24 pb-20 transition-colors duration-300">
            <Meta title="About - Dream Look" />
            
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-10">
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                >
                    <h1 className="text-4xl md:text-5xl font-serif text-[#1C1C1C] dark:text-white mb-6 uppercase tracking-widest">
                        About Dream Look
                    </h1>
                    <div className="w-16 h-0.5 bg-[#C59D5F] mx-auto mb-8"></div>
                    <p className="text-xl md:text-2xl font-light text-gray-600 dark:text-gray-300 leading-relaxed italic mb-16">
                        "Redefining Men's Fashion with Style, Elegance, and Sophistication."
                    </p>
                </motion.div>

                <div className="space-y-24 text-left">
                    {/* Story Section */}
                    <motion.div 
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: "-100px" }}
                        transition={{ duration: 0.8 }}
                        className="flex flex-col md:flex-row gap-12 items-center"
                    >
                        <div className="md:w-1/2">
                            <h2 className="text-3xl font-serif text-[#1C1C1C] dark:text-white uppercase tracking-widest mb-6">Our Story</h2>
                            <p className="text-gray-600 dark:text-gray-400 leading-relaxed font-light text-lg">
                                Dream Look started with a simple vision: to empower men to look and feel their absolute best. 
                                We believe that fashion is not merely about clothing; it's a statement of expression, confidence, and identity. 
                                From humble beginnings, we have curated a collection that speaks directly to the modern man—sophisticated, dynamic, and undeniably timeless.
                            </p>
                        </div>
                        <div className="md:w-1/2">
                            <div className="aspect-[4/5] bg-gray-100 dark:bg-[#1e1e1e] relative">
                                <img src="/images/carousel/men3.jpg" alt="Our Story" className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700" />
                                <div className="absolute inset-0 border border-white/20 m-4 pointer-events-none"></div>
                            </div>
                        </div>
                    </motion.div>

                    {/* Mission Section */}
                    <motion.div 
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: "-100px" }}
                        transition={{ duration: 0.8 }}
                        className="flex flex-col md:flex-row-reverse gap-12 items-center"
                    >
                        <div className="md:w-1/2">
                            <h2 className="text-3xl font-serif text-[#1C1C1C] dark:text-white uppercase tracking-widest mb-6">Our Mission</h2>
                            <p className="text-gray-600 dark:text-gray-400 leading-relaxed font-light text-lg">
                                Our mission is to provide high-quality, meticulously tailored apparel that fits every occasion perfectly. 
                                Whether you are commanding a boardroom, enjoying a casual weekend escape, or attending a special evening event, 
                                Dream Look has something exclusively for you. We prioritize exceptional fabrics, impeccable fits, and enduring designs.
                            </p>
                        </div>
                        <div className="md:w-1/2">
                            <div className="aspect-[4/5] bg-gray-100 dark:bg-[#1e1e1e] relative">
                                <img src="/images/carousel/men2.jpg" alt="Our Mission" className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700" />
                                <div className="absolute inset-0 border border-white/20 m-4 pointer-events-none"></div>
                            </div>
                        </div>
                    </motion.div>

                    {/* Values Section */}
                    <motion.div 
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: "-100px" }}
                        transition={{ duration: 0.8 }}
                        className="border-t border-gray-200 dark:border-gray-800 pt-20"
                    >
                        <h2 className="text-3xl font-serif text-[#1C1C1C] dark:text-white uppercase tracking-widest mb-12 text-center">Core Values</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 text-center">
                            <div className="bg-[#F8F9FA] dark:bg-[#1e1e1e] p-10 hover:-translate-y-2 transition-transform duration-300">
                                <h3 className="text-lg uppercase tracking-widest font-semibold text-[#C59D5F] mb-4">Uncompromising Quality</h3>
                                <p className="text-gray-600 dark:text-gray-400 font-light leading-relaxed">We never compromise on the materials and craftsmanship. Every thread is selected with purpose.</p>
                            </div>
                            <div className="bg-[#F8F9FA] dark:bg-[#1e1e1e] p-10 hover:-translate-y-2 transition-transform duration-300">
                                <h3 className="text-lg uppercase tracking-widest font-semibold text-[#C59D5F] mb-4">Timeless Style</h3>
                                <p className="text-gray-600 dark:text-gray-400 font-light leading-relaxed">We stay subtly ahead of trends while deeply honoring classic sartorial aesthetics.</p>
                            </div>
                            <div className="bg-[#F8F9FA] dark:bg-[#1e1e1e] p-10 hover:-translate-y-2 transition-transform duration-300">
                                <h3 className="text-lg uppercase tracking-widest font-semibold text-[#C59D5F] mb-4">Customer Prestige</h3>
                                <p className="text-gray-600 dark:text-gray-400 font-light leading-relaxed">Your satisfaction is paramount. We provide a bespoke experience tailored to your elevated expectations.</p>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </div>
    );
};

export default AboutScreen;
