import React from 'react';
import ErrorFallback from './ErrorFallback';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        // Update state so the next render will show the fallback UI.
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        // You can also log the error to an error reporting service
        if (import.meta.env.MODE === 'development') {
            console.error('ErrorBoundary caught an error:', error, errorInfo);
        }
    }

    resetErrorBoundary = () => {
        this.setState({ hasError: false, error: null });
        // Optional: window.location.reload() if deep reset is needed
    };

    render() {
        if (this.state.hasError) {
            // You can render any custom fallback UI
            return (
                <ErrorFallback
                    error={this.state.error}
                    resetErrorBoundary={this.resetErrorBoundary}
                />
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
