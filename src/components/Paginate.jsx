import React from 'react';
import { Link } from 'react-router-dom';

const Paginate = ({ pages, page, isAdmin = false, keyword = '' }) => {
    return (
        pages > 1 && (
            <div className="flex justify-center items-center space-x-2 mt-12 mb-8">
                {[...Array(pages).keys()].map((x) => (
                    <Link
                        key={x + 1}
                        to={
                            !isAdmin
                                ? keyword
                                    ? `/search/${keyword}/page/${x + 1}`
                                    : `/page/${x + 1}`
                                : `/admin/productlist/${x + 1}`
                        }
                        className={`w-10 h-10 flex items-center justify-center border transition-all duration-300 ${
                            x + 1 === page
                                ? 'bg-[#1C1C1C] border-[#1C1C1C] text-white dark:bg-white dark:border-white dark:text-[#121212]'
                                : 'bg-transparent border-gray-300 dark:border-gray-700 text-gray-500 hover:border-[#1C1C1C] hover:text-[#1C1C1C] dark:hover:border-white dark:hover:text-white'
                        }`}
                    >
                        {x + 1}
                    </Link>
                ))}
            </div>
        )
    );
};

export default Paginate;
