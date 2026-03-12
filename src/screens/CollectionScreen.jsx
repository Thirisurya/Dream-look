import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Product from '../components/Product';
import Paginate from '../components/Paginate';
import Meta from '../components/Meta';
import FilterSidebar from '../components/FilterSidebar';
import { useGetProductsQuery } from '../slices/productsApiSlice';
import { motion } from 'framer-motion';

const CollectionScreen = () => {
    const { keyword, pageNumber } = useParams();
    const [filters, setFilters] = useState({});

    // Construct query parameters
    const queryParams = {
        keyword,
        pageNumber,
        ...filters
    };

    // Convert array filters to comma-separated strings for the backend
    Object.keys(queryParams).forEach(key => {
        if (Array.isArray(queryParams[key]) && queryParams[key].length > 0) {
            queryParams[key] = queryParams[key].join(',');
        } else if (Array.isArray(queryParams[key]) && queryParams[key].length === 0) {
            delete queryParams[key]; // Remove empty arrays
        }
    });

    const { data, isLoading, error } = useGetProductsQuery(queryParams);

    return (
        <div className="bg-white dark:bg-[#121212] min-h-screen pt-24 pb-16 transition-colors duration-300">
            <Meta title="Collection - Dream Look" />
            
            {/* Page Header */}
            <div className="bg-[#F8F9FA] dark:bg-[#1e1e1e] py-12 mb-10 transition-colors duration-300">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h1 className="text-4xl md:text-5xl font-serif text-[#0B132B] dark:text-white mb-4 uppercase tracking-widest">
                        {keyword ? `Search Results: "${keyword}"` : 'The Collection'}
                    </h1>
                    {data && (
                        <p className="text-sm text-gray-500 dark:text-gray-400 font-light tracking-wide">
                            Showing {data.products.length} Products
                        </p>
                    )}
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col lg:flex-row gap-10">
                    {/* Sidebar */}
                    <div className="w-full lg:w-1/4">
                        <FilterSidebar filters={filters} setFilters={setFilters} />
                    </div>

                    {/* Product Grid Area */}
                    <div className="w-full lg:w-3/4">
                        {isLoading ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                                {[1, 2, 3, 4, 5, 6].map(i => (
                                    <div key={i} className="space-y-4">
                                        <div className="skeleton h-[400px] w-full"></div>
                                        <div className="skeleton h-4 w-3/4"></div>
                                        <div className="skeleton h-4 w-1/4"></div>
                                    </div>
                                ))}
                            </div>
                        ) : error ? (
                            <div className="text-center text-red-500 p-8 border border-red-200 bg-red-50 rounded">
                                {error?.data?.message || error.error}
                            </div>
                        ) : (
                            <>
                                {data.products.length === 0 ? (
                                    <div className="text-center py-20">
                                        <h3 className="text-2xl font-serif text-[#1C1C1C] dark:text-white mb-4">No products found matching these filters.</h3>
                                        <button 
                                            onClick={() => setFilters({})} 
                                            className="text-[#C59D5F] hover:underline uppercase tracking-widest text-sm font-semibold"
                                        >
                                            Clear All Filters
                                        </button>
                                    </div>
                                ) : (
                                    <>
                                        {/* Notice lg:grid-cols-3 is here because the sidebar takes up 1 column of the 4 column layout */}
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
                                            {data.products.map((product, index) => (
                                                <motion.div 
                                                    key={product._id}
                                                    initial={{ opacity: 0, y: 20 }}
                                                    whileInView={{ opacity: 1, y: 0 }}
                                                    viewport={{ once: true }}
                                                    transition={{ delay: (index % 6) * 0.1 }}
                                                >
                                                    <Product product={product} />
                                                </motion.div>
                                            ))}
                                        </div>
                                        
                                        <div className="mt-16 flex justify-center border-t border-gray-200 dark:border-gray-800 pt-8">
                                            <Paginate pages={data.pages} page={data.page} keyword={keyword ? keyword : ''} isAdmin={false} />
                                        </div>
                                    </>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CollectionScreen;
