import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { FaShoppingCart, FaUser, FaSignOutAlt, FaHeart, FaBars, FaTimes, FaMoon, FaSun } from 'react-icons/fa';
import { logout } from '../slices/authSlice';
import { clearCartItems } from '../slices/cartSlice';
import { apiSlice } from '../slices/apiSlice';
import SearchBox from './SearchBox';
import { motion, AnimatePresence } from 'framer-motion';

const Header = () => {
    const { cartItems } = useSelector((state) => state.cart);
    const { userInfo } = useSelector((state) => state.auth);
    const wishlistState = useSelector((state) => state.wishlist);
    const wishlistItems = Array.isArray(wishlistState?.wishlistItems) ? wishlistState.wishlistItems : [];

    const displayCartItems = userInfo ? cartItems : [];

    const dispatch = useDispatch();
    const navigate = useNavigate();

    const [isScrolled, setIsScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [darkMode, setDarkMode] = useState(
        localStorage.getItem('theme') === 'dark'
    );
    const [dropdownOpen, setDropdownOpen] = useState(false);

    // Initial theme check
    useEffect(() => {
        if (darkMode) {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }
    }, [darkMode]);

    // Scroll effect for glassmorphism
    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const toggleTheme = () => {
        setDarkMode(!darkMode);
    };

    const logoutHandler = async () => {
        try {
            // Remove the generic cart key so next user doesn't inherit it
            localStorage.removeItem('cart');
            dispatch(logout());
            dispatch(clearCartItems());
            dispatch(apiSlice.util.resetApiState());
            setDropdownOpen(false);
            window.location.href = '/login';
        } catch (error) {
            console.error('Logout failed:', error);
        }
    };

    const navLinks = [
        { name: 'Home', path: '/' },
        { name: 'Collection', path: '/collection' },
        { name: 'About', path: '/about' },
        { name: 'Contact', path: '/contact' }
    ];

    return (
        <header 
            className={`w-full z-50 transition-all duration-300 ${
                isScrolled 
                ? 'fixed top-0 bg-white/95 dark:bg-[#121212]/95 backdrop-blur-md shadow-sm py-3' 
                : 'absolute top-[32px] bg-transparent py-5'
            }`}
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center">
                    
                    {/* Logo */}
                    <Link to="/" className="text-2xl font-serif font-bold tracking-widest text-[#0B132B] dark:text-white relative group">
                        DREAM LOOK
                        <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#C59D5F] transition-all duration-300 group-hover:w-full"></span>
                    </Link>

                    {/* Desktop Navigation */}
                    <nav className="hidden md:flex gap-8 items-center">
                        {navLinks.map((link) => (
                            <Link 
                                key={link.name} 
                                to={link.path} 
                                className="text-gray-800 dark:text-gray-200 hover:text-[#C59D5F] dark:hover:text-[#C59D5F] font-medium transition-colors duration-200"
                            >
                                {link.name}
                            </Link>
                        ))}
                    </nav>

                    {/* Right Side Icons & Actions */}
                    <div className="hidden md:flex items-center gap-6">
                        <SearchBox />
                        
                        {/* Theme Toggle */}
                        <button onClick={toggleTheme} className="text-gray-600 dark:text-gray-300 hover:text-[#C59D5F] transition-colors">
                            {darkMode ? <FaSun size={18} /> : <FaMoon size={18} />}
                        </button>

                        {/* Wishlist Icon */}
                        <Link to="/wishlist" className="relative text-gray-600 dark:text-gray-300 hover:text-[#C59D5F] transition-colors">
                            <FaHeart size={20} />
                            {wishlistItems.length > 0 && (
                                <span className="absolute -top-2 -right-2 bg-[#C59D5F] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full inline-block">
                                    {wishlistItems.length}
                                </span>
                            )}
                        </Link>

                        {/* Cart Icon */}
                        <Link to="/cart" className="relative text-gray-600 dark:text-gray-300 hover:text-[#C59D5F] transition-colors">
                            <FaShoppingCart size={20} />
                            {displayCartItems.length > 0 && (
                                <span className="absolute -top-2 -right-2 bg-[#1C1C1C] dark:bg-white dark:text-[#1C1C1C] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full inline-block">
                                    {displayCartItems.reduce((a, c) => a + c.qty, 0)}
                                </span>
                            )}
                        </Link>

                        {/* User Dropdown */}
                        {userInfo ? (
                            <div className="relative">
                                <button 
                                    onClick={() => setDropdownOpen(!dropdownOpen)}
                                    className="flex items-center gap-1 text-gray-800 dark:text-gray-200 hover:text-[#C59D5F] font-medium"
                                >
                                    <span>{userInfo.name.split(' ')[0]}</span>
                                    <FaUser size={16} />
                                </button>
                                
                                <AnimatePresence>
                                    {dropdownOpen && (
                                        <motion.div 
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: 10 }}
                                            className="absolute right-0 mt-2 w-48 bg-white dark:bg-[#1e1e1e] border border-gray-100 dark:border-gray-800 rounded-lg shadow-lg overflow-hidden flex flex-col"
                                        >
                                            <Link to="/profile" className="px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 text-sm text-gray-700 dark:text-gray-200 border-b border-gray-100 dark:border-gray-800" onClick={() => setDropdownOpen(false)}>My Profile</Link>
                                            {userInfo.isAdmin && (
                                                <a href="/admin/dashboard" className="px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 text-sm font-semibold text-[#0B132B] dark:text-[#C59D5F] border-b border-gray-100 dark:border-gray-800">Admin Dashboard</a>
                                            )}
                                            <button onClick={logoutHandler} className="px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-800 text-sm text-red-500 font-medium">Log Out</button>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        ) : (
                            <Link to="/login" className="flex items-center gap-2 text-sm font-medium border border-[#0B132B] dark:border-gray-300 px-4 py-2 rounded text-[#0B132B] dark:text-white hover:bg-[#0B132B] hover:text-white dark:hover:bg-white dark:hover:text-[#121212] transition-colors">
                                <FaUser /> Sign In
                            </Link>
                        )}
                    </div>

                    {/* Mobile Menu Button */}
                    <button 
                        className="md:hidden text-gray-800 dark:text-gray-200 focus:outline-none"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    >
                        {mobileMenuOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
                    </button>

                </div>
            </div>

            {/* Mobile Menu Drawer */}
            <AnimatePresence>
                {mobileMenuOpen && (
                    <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="md:hidden bg-white dark:bg-[#121212] border-t border-gray-100 dark:border-gray-800"
                    >
                        <div className="px-4 pt-4 pb-6 space-y-4">
                            {navLinks.map((link) => (
                                <Link 
                                    key={link.name} 
                                    to={link.path} 
                                    className="block font-medium text-gray-800 dark:text-gray-200 hover:text-[#C59D5F]"
                                    onClick={() => setMobileMenuOpen(false)}
                                >
                                    {link.name}
                                </Link>
                            ))}
                            
                            <hr className="border-gray-200 dark:border-gray-800" />
                            
                            <div className="flex justify-between items-center">
                                <span className="text-gray-600 dark:text-gray-400">Theme</span>
                                <button onClick={toggleTheme} className="text-gray-800 dark:text-white">
                                    {darkMode ? 'Light Mode' : 'Dark Mode'}
                                </button>
                            </div>

                            <div className="flex justify-around pt-4">
                                <Link to="/wishlist" onClick={() => setMobileMenuOpen(false)} className="flex flex-col items-center text-gray-600 dark:text-gray-400">
                                    <FaHeart size={20} />
                                    <span className="text-xs mt-1">Wishlist ({wishlistItems.length})</span>
                                </Link>
                                <Link to="/cart" onClick={() => setMobileMenuOpen(false)} className="flex flex-col items-center text-gray-600 dark:text-gray-400">
                                    <FaShoppingCart size={20} />
                                    <span className="text-xs mt-1">Cart ({displayCartItems.reduce((a, c) => a + c.qty, 0)})</span>
                                </Link>
                                {userInfo ? (
                                    <Link to="/profile" onClick={() => setMobileMenuOpen(false)} className="flex flex-col items-center text-gray-600 dark:text-gray-400">
                                        <FaUser size={20} />
                                        <span className="text-xs mt-1">Profile</span>
                                    </Link>
                                ) : (
                                    <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="flex flex-col items-center text-gray-600 dark:text-gray-400">
                                        <FaUser size={20} />
                                        <span className="text-xs mt-1">Sign In</span>
                                    </Link>
                                )}
                            </div>
                            
                            {userInfo?.isAdmin && (
                                <a href="/admin/dashboard" className="block text-center bg-[#1C1C1C] text-white dark:bg-[#C59D5F] dark:text-white py-2 rounded font-medium mt-4">
                                    Admin Dashboard
                                </a>
                            )}
                            {userInfo && (
                                <button onClick={logoutHandler} className="block w-full text-center border border-red-500 text-red-500 py-2 rounded font-medium mt-2">
                                    Logout
                                </button>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    );
};

export default Header;
