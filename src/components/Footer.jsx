import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
    return (
        <footer className="bg-[#1C1C1C] dark:bg-black text-white pt-20 pb-10 border-t border-[#2C2C2C]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row justify-between items-center md:items-start gap-12 text-center md:text-left">
                    <div className="space-y-4 max-w-sm">
                        <Link to="/" className="text-2xl font-serif font-bold tracking-widest uppercase">
                            Dream Look
                        </Link>
                        <p className="text-xs text-[#C59D5F] uppercase tracking-[0.2em] font-medium">Men's Fashion Collection</p>
                        <p className="text-gray-400 font-light text-sm leading-relaxed">
                            204, Uzhavu Vanika Valakam, Anna Nagar,
                            Kangeyam Main Road, Arachalur,
                            Erode - 638101, Tamil Nadu
                        </p>
                        <p className="text-gray-400 font-light text-sm">
                            <a href="tel:+919965088654" className="hover:text-[#C59D5F] transition-colors">+91 99650 88654</a>
                        </p>
                    </div>

                    <div className="flex flex-wrap justify-center md:justify-end gap-10 sm:gap-16">
                        <div className="space-y-4">
                            <h4 className="text-xs font-semibold uppercase tracking-widest text-[#C59D5F]">Explore</h4>
                            <div className="flex flex-col space-y-2">
                                <Link to="/" className="text-sm text-gray-400 hover:text-white transition-colors uppercase tracking-wider">Home</Link>
                                <Link to="/collection" className="text-sm text-gray-400 hover:text-white transition-colors uppercase tracking-wider">Collection</Link>
                                <Link to="/about" className="text-sm text-gray-400 hover:text-white transition-colors uppercase tracking-wider">About</Link>
                                <Link to="/contact" className="text-sm text-gray-400 hover:text-white transition-colors uppercase tracking-wider">Contact</Link>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <h4 className="text-xs font-semibold uppercase tracking-widest text-[#C59D5F]">Legal</h4>
                            <div className="flex flex-col space-y-2">
                                <span className="text-sm text-gray-400 hover:text-white transition-colors uppercase tracking-wider cursor-pointer">Privacy Policy</span>
                                <span className="text-sm text-gray-400 hover:text-white transition-colors uppercase tracking-wider cursor-pointer">Terms of Service</span>
                                <span className="text-sm text-gray-400 hover:text-white transition-colors uppercase tracking-wider cursor-pointer">Shipping & Returns</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-16 pt-8 border-t border-[#2C2C2C] text-center text-xs text-gray-500 tracking-widest uppercase">
                    &copy; {new Date().getFullYear()} Dream Look. All rights reserved.
                </div>
            </div>
        </footer>
    );
};

export default Footer;
