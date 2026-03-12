import React from 'react';

const ErrorFallback = ({ error, resetErrorBoundary }) => {
    const isDev = import.meta.env.MODE === 'development';

    return (
        <div className="bg-[#F8F9FA] dark:bg-[#121212] min-h-screen flex flex-col justify-center items-center py-20 transition-colors duration-300 px-4">
            <div className="max-w-xl w-full text-center bg-white dark:bg-[#1e1e1e] p-10 border border-gray-100 dark:border-gray-800 shadow-sm">
                <h1 className="text-3xl font-serif text-[#1C1C1C] dark:text-white uppercase tracking-widest mb-4">
                    Oops! Something went wrong.
                </h1>
                <p className="text-gray-500 dark:text-gray-400 font-light leading-relaxed mb-8">
                    We encountered an unexpected error. Please try again or return using the home button.
                </p>

                {isDev && error && (
                    <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-4 border border-red-100 dark:border-red-900 mb-8 text-left overflow-x-auto text-sm">
                        <p className="font-semibold mb-2">{error.toString()}</p>
                        <pre className="font-mono text-xs opacity-80">{error.stack}</pre>
                    </div>
                )}

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <button 
                        onClick={resetErrorBoundary}
                        className="bg-[#1C1C1C] dark:bg-white text-white dark:text-[#121212] px-8 py-3 uppercase tracking-widest text-sm font-semibold hover:bg-[#C59D5F] dark:hover:bg-[#C59D5F] dark:hover:text-white transition-colors"
                    >
                        Try Again
                    </button>
                    <button 
                        onClick={() => window.location.href = '/'}
                        className="bg-transparent border border-[#1C1C1C] dark:border-white text-[#1C1C1C] dark:text-white px-8 py-3 uppercase tracking-widest text-sm font-semibold hover:bg-[#1C1C1C] hover:text-white dark:hover:bg-white dark:hover:text-[#121212] transition-colors"
                    >
                        Go Home
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ErrorFallback;
