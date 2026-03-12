import React, { useState } from 'react';
import { FaChevronDown, FaChevronUp, FaTshirt, FaShoePrints, FaGlasses } from 'react-icons/fa';
import { GiTrousers } from 'react-icons/gi';

const FilterSection = ({ title, options, selected, onChange, type = 'checkbox' }) => {
    const [isOpen, setIsOpen] = useState(true);

    const handleChange = (value) => {
        if (type === 'checkbox') {
            const newSelected = selected.includes(value)
                ? selected.filter(item => item !== value)
                : [...selected, value];
            onChange(newSelected);
        } else {
            onChange(value);
        }
    };

    return (
        <div className="border-b border-gray-200 dark:border-gray-800 py-4">
            <div 
                className="flex justify-between items-center cursor-pointer text-[#1C1C1C] dark:text-gray-200 hover:text-[#C59D5F] transition-colors"
                onClick={() => setIsOpen(!isOpen)}
            >
                <h3 className="font-semibold uppercase tracking-wider text-sm">{title}</h3>
                {isOpen ? <FaChevronUp size={12} /> : <FaChevronDown size={12} />}
            </div>
            
            <div className={`mt-4 space-y-3 overflow-hidden transition-all duration-300 ${isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
                {options.map((option) => (
                    <label key={option} className="flex items-center space-x-3 cursor-pointer group">
                        <input
                            type={type}
                            value={option}
                            checked={type === 'checkbox' ? selected.includes(option) : selected === option}
                            onChange={() => handleChange(option)}
                            className="form-checkbox h-4 w-4 text-[#C59D5F] border-gray-300 dark:border-gray-600 rounded-sm focus:ring-[#C59D5F] dark:bg-gray-800"
                        />
                        <span className="text-sm text-gray-600 dark:text-gray-400 group-hover:text-[#1C1C1C] dark:group-hover:text-white transition-colors">
                            {option}
                        </span>
                    </label>
                ))}
            </div>
        </div>
    );
};

const FilterSidebar = ({ filters, setFilters }) => {

    const updateFilter = (category, value) => {
        setFilters(prev => ({ ...prev, [category]: value }));
    };

    const filterOptions = {
        category: ['T-Shirts', 'Shirts', 'Shoes', 'Jackets', 'Pants', 'Accessories'],
        sizes: ['S', 'M', 'L', 'XL', '30', '32', '34', '36', '8', '9', '10', '11'],
        brand: ['Nike', 'Adidas', 'Levis', 'H&M', 'Zara', 'Ray-Ban'],
        color: ['Black', 'White', 'Blue', 'Beige', 'Grey', 'Green'],
    };

    return (
        <aside className="w-full lg:w-64 flex-shrink-0 bg-white dark:bg-[#121212] pr-6">
            <div className="flex justify-between items-end mb-6 border-b border-gray-200 dark:border-gray-800 pb-4">
                <h2 className="text-xl font-serif text-[#0B132B] dark:text-white">Filters</h2>
                <button
                    className="text-xs font-semibold text-gray-500 hover:text-[#C59D5F] uppercase tracking-wider transition-colors"
                    onClick={() => setFilters({})}
                >
                    Clear All
                </button>
            </div>

            {/* Price Range Slider (UI Only for now, connected to backend later) */}
            <div className="border-b border-gray-200 dark:border-gray-800 py-4">
                <h3 className="font-semibold uppercase tracking-wider text-sm text-[#1C1C1C] dark:text-gray-200 mb-4">Price Range</h3>
                <div className="px-2">
                    <input 
                        type="range" 
                        min="0" 
                        max="10000" 
                        className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700 accent-[#C59D5F]" 
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-2">
                        <span>₹0</span>
                        <span>₹10,000+</span>
                    </div>
                </div>
            </div>

            {/* Category with Icons */}
            <div className="border-b border-gray-200 dark:border-gray-800 py-4">
                <h3 className="font-semibold uppercase tracking-wider text-sm text-[#1C1C1C] dark:text-gray-200 mb-4">Categories</h3>
                <div className="grid grid-cols-2 gap-2">
                    {filterOptions.category.map((cat) => (
                        <button 
                            key={cat}
                            onClick={() => {
                                const newCats = (filters.category || []).includes(cat) 
                                    ? filters.category.filter(c => c !== cat)
                                    : [...(filters.category || []), cat];
                                updateFilter('category', newCats);
                            }}
                            className={`flex flex-col items-center justify-center p-3 border rounded transition-all duration-300 ${
                                (filters.category || []).includes(cat)
                                ? 'border-[#C59D5F] text-[#C59D5F] bg-[#C59D5F]/10'
                                : 'border-gray-200 dark:border-gray-800 text-gray-500 hover:border-[#1C1C1C] dark:hover:border-white'
                            }`}
                        >
                            {cat === 'T-Shirts' || cat === 'Shirts' || cat === 'Jackets' ? <FaTshirt size={20} className="mb-2" /> :
                             cat === 'Shoes' ? <FaShoePrints size={20} className="mb-2" /> :
                             cat === 'Pants' ? <GiTrousers size={20} className="mb-2" /> :
                             <FaGlasses size={20} className="mb-2" />}
                            <span className="text-[10px] uppercase font-semibold tracking-wider">{cat}</span>
                        </button>
                    ))}
                </div>
            </div>

            <FilterSection
                title="Sizes"
                options={filterOptions.sizes}
                selected={filters.sizes || []}
                onChange={(val) => updateFilter('sizes', val)}
            />

            <FilterSection
                title="Brand"
                options={filterOptions.brand}
                selected={filters.brand || []}
                onChange={(val) => updateFilter('brand', val)}
            />

            <FilterSection
                title="Color"
                options={filterOptions.color}
                selected={filters.color || []}
                onChange={(val) => updateFilter('color', val)}
            />
        </aside>
    );
};

export default FilterSidebar;
