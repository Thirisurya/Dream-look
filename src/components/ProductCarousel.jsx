import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useGetTopProductsQuery } from '../slices/productsApiSlice';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { motion } from 'framer-motion';

const ProductCarousel = () => {
    const { data: products, isLoading, error } = useGetTopProductsQuery();
    const scrollRef = useRef(null);

    const scroll = (direction) => {
        const { current } = scrollRef;
        if (current) {
            const scrollAmount = direction === 'left' ? -current.offsetWidth : current.offsetWidth;
            current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        }
    };

    if (isLoading) return null;
    if (error) return <div className="text-red-500 text-center py-10">{error?.data?.message || error.error}</div>;

    return (
        <div className="relative group w-full">
            {/* Navigation Buttons */}
            <button 
                onClick={() => scroll('left')} 
                className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 md:-translate-x-8 z-10 w-12 h-12 bg-white/80 dark:bg-[#1C1C1C]/80 backdrop-blur-md rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 shadow-md text-[#1C1C1C] dark:text-white hover:text-[#C59D5F] hover:scale-110"
            >
                <FaChevronLeft size={16} />
            </button>
            <button 
                onClick={() => scroll('right')} 
                className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 md:translate-x-8 z-10 w-12 h-12 bg-white/80 dark:bg-[#1C1C1C]/80 backdrop-blur-md rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 shadow-md text-[#1C1C1C] dark:text-white hover:text-[#C59D5F] hover:scale-110"
            >
                <FaChevronRight size={16} />
            </button>

            {/* Carousel Container */}
            <div 
                ref={scrollRef}
                className="flex overflow-x-auto gap-6 sm:gap-8 pb-8 pt-4 px-2 snap-x snap-mandatory scrollbar-hide scroll-smooth"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
                {products.map((product, index) => (
                    <motion.div 
                        key={product._id} 
                        initial={{ opacity: 0, x: 50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6, delay: index * 0.1 }}
                        className="flex-none w-[70vw] sm:w-[45vw] md:w-[30vw] lg:w-[22vw] snap-center group/item"
                    >
                        <Link to={`/product/${product._id}`} className="block relative aspect-[3/4] overflow-hidden bg-gray-100 dark:bg-[#1e1e1e] rounded-sm">
                            <img 
                                src={product.image} 
                                alt={product.name} 
                                className="w-full h-full object-cover mix-blend-multiply dark:mix-blend-normal transform transition-transform duration-700 group-hover/item:scale-105"
                            />
                            {/* Overlay */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover/item:opacity-100 transition-opacity duration-300"></div>
                            
                            {/* Content */}
                            <div className="absolute bottom-0 left-0 w-full p-6 translate-y-4 opacity-0 group-hover/item:translate-y-0 group-hover/item:opacity-100 transition-all duration-300">
                                <h3 className="text-white font-serif text-lg md:text-xl truncate tracking-wide">{product.name}</h3>
                                <p className="text-[#C59D5F] font-semibold mt-1">₹{product.price}</p>
                            </div>
                        </Link>
                    </motion.div>
                ))}
            </div>
        </div>
    );
};

export default ProductCarousel;
