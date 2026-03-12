import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const ProductGallery = ({ images, name }) => {
    const [selectedImage, setSelectedImage] = useState(images[0]);

    return (
        <div className="flex flex-col md:flex-row-reverse gap-4">
            {/* Main Image View */}
            <div className="flex-1 relative aspect-[3/4] md:aspect-auto md:h-[600px] overflow-hidden bg-gray-100 dark:bg-gray-800 rounded-sm">
                <AnimatePresence mode="wait">
                    <motion.img 
                        key={selectedImage}
                        src={selectedImage} 
                        alt={name} 
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="w-full h-full object-cover object-center"
                    />
                </AnimatePresence>
            </div>
            
            {/* Thumbnail Sidebar / Bottom Row */}
            {images.length > 1 && (
                <div className="flex flex-row md:flex-col gap-3 overflow-x-auto md:overflow-visible pb-2 md:pb-0 scrollbar-hide md:w-24">
                    {images.map((img, index) => (
                        <button
                            key={index}
                            className={`relative flex-shrink-0 w-20 md:w-full aspect-[3/4] overflow-hidden rounded-sm border-2 transition-all duration-300 ${
                                selectedImage === img 
                                ? 'border-[#C59D5F] shadow-sm' 
                                : 'border-transparent hover:border-gray-300 dark:hover:border-gray-600'
                            }`}
                            onClick={() => setSelectedImage(img)}
                        >
                            <img 
                                src={img} 
                                alt={`${name} ${index + 1}`} 
                                className="w-full h-full object-cover"
                            />
                            {selectedImage === img && (
                                <div className="absolute inset-0 bg-white/10 dark:bg-black/10"></div>
                            )}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ProductGallery;
