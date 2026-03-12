import React from 'react';
import { FaTruck } from 'react-icons/fa';

const AnnouncementBar = () => {
    return (
        <div className="bg-[#1C1C1C] dark:bg-[#C59D5F] text-white dark:text-[#121212] py-2 text-xs uppercase tracking-[0.2em] font-medium z-[60] relative">
            <div className="max-w-7xl mx-auto px-4 flex justify-center items-center gap-3">
                <FaTruck size={14} />
                <span>Free Shipping on orders over ₹599 | Call us: +91 99650 88654</span>
            </div>
        </div>
    );
};

export default AnnouncementBar;
