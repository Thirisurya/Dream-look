import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FaSearch } from 'react-icons/fa';

const SearchBox = () => {
    const navigate = useNavigate();
    const { keyword: urlKeyword } = useParams();
    const [keyword, setKeyword] = useState(urlKeyword || '');

    const submitHandler = (e) => {
        e.preventDefault();
        if (keyword.trim()) {
            navigate(`/search/${keyword}`);
        } else {
            navigate('/');
        }
    };

    return (
        <form onSubmit={submitHandler} className="relative flex items-center group">
            <input
                type="text"
                name="q"
                onChange={(e) => setKeyword(e.target.value)}
                value={keyword}
                autoComplete="off"
                placeholder="Search..."
                className="w-0 bg-transparent border-none outline-none group-hover:w-48 group-hover:border-b group-hover:border-[#1C1C1C] dark:group-hover:border-white focus:w-48 focus:border-b focus:border-[#C59D5F] text-sm text-[#1C1C1C] dark:text-white transition-all duration-300 px-0 group-hover:px-2 focus:px-2 py-1 placeholder-gray-400"
            />
            <button type="submit" className="text-gray-600 dark:text-gray-300 hover:text-[#C59D5F] dark:hover:text-[#C59D5F] transition-colors p-1">
                <FaSearch size={18} />
            </button>
        </form>
    );
};

export default SearchBox;
