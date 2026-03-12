import React from 'react';
import { Link } from 'react-router-dom';
import { FaCheck } from 'react-icons/fa';

const CheckoutSteps = ({ step1, step2, step3, step4 }) => {
    
    // Helper to render each step
    const renderStep = (isActive, isCompleted, link, label, stepNumber) => {
        const content = (
            <div className={`flex items-center gap-2 lg:gap-3 transition-colors duration-300 ${isActive || isCompleted ? 'text-[#C59D5F]' : 'text-gray-400 dark:text-gray-500'}`}>
                <div className={`flex items-center justify-center w-6 h-6 lg:w-8 lg:h-8 rounded-full border text-xs lg:text-sm font-bold transition-all duration-300 ${
                    isCompleted 
                        ? 'bg-[#C59D5F] border-[#C59D5F] text-white' 
                        : isActive 
                            ? 'border-[#C59D5F] text-[#C59D5F] bg-[#FCF8F2] dark:bg-[#1A1813]' 
                            : 'border-gray-300 dark:border-gray-600 text-gray-400 dark:text-gray-500'
                }`}>
                    {isCompleted ? <FaCheck size={10} /> : stepNumber}
                </div>
                <span className={`uppercase tracking-widest text-[10px] lg:text-xs font-semibold hidden sm:inline-block ${isActive ? 'text-[#1C1C1C] dark:text-white' : ''}`}>
                    {label}
                </span>
            </div>
        );

        return isCompleted || isActive ? (
            <Link to={link || '#'} className="hover:opacity-80 transition-opacity">
                {content}
            </Link>
        ) : (
            <div className="cursor-not-allowed opacity-70">
                {content}
            </div>
        );
    };

    // Helper to render dividers
    const renderDivider = (isActive) => (
        <div className={`h-px w-8 sm:w-16 lg:w-24 transition-colors duration-500 ${isActive ? 'bg-[#C59D5F]' : 'bg-gray-200 dark:bg-gray-800'}`}></div>
    );

    return (
        <div className="flex items-center justify-center gap-2 sm:gap-4 mb-8">
            {renderStep(step1, step2, '/login', 'Sign In', 1)}
            {renderDivider(step2)}
            
            {renderStep(step2, step3, '/shipping', 'Shipping', 2)}
            {renderDivider(step3)}
            
            {renderStep(step3, step4, '/payment', 'Payment', 3)}
            {renderDivider(step4)}
            
            {renderStep(step4, false, '/placeorder', 'Review', 4)}
        </div>
    );
};

export default CheckoutSteps;
