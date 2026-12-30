import React from 'react';
import { FaRedo, FaHome } from 'react-icons/fa';
import { trackError } from '../../utils/analytics';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught render error:', error, info);
    trackError('react_error_boundary', {
      code: error?.name || 'RenderError',
      message: error?.message || 'component_render_error',
      context: this.props.resetKey || (typeof window !== 'undefined' ? window.location.pathname : 'unknown'),
    });
  }

  componentDidUpdate(prevProps) {
    if (this.state.hasError && this.props.resetKey !== prevProps.resetKey) {
      this.setState({ hasError: false });
    }
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[65vh] flex items-center justify-center px-4 py-12 bg-[#F7F5F0] text-[#081B33]">
          <div className="max-w-md w-full bg-[#FDFCFA] rounded-3xl border border-[#E5E1D8] shadow-soft p-8 text-center space-y-5">
            <div className="w-12 h-12 rounded-2xl bg-[#EEF5FC] text-[#0A6FD8] flex items-center justify-center mx-auto font-display font-bold text-xl">
              !
            </div>
            <div className="space-y-1.5">
              <h2 className="font-display text-xl font-bold text-[#081B33]">
                Something went wrong
              </h2>
              <p className="text-sm text-[#526071] leading-relaxed">
                This page hit an unexpected display issue. Reload to try again or head back to the home page.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={this.handleReload}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#081B33] hover:bg-[#0A6FD8] text-white text-sm font-semibold transition-colors"
              >
                <FaRedo size={12} />
                <span>Reload page</span>
              </button>
              <a
                href="/"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-[#F7F5F0] text-[#081B33] border border-[#E5E1D8] text-sm font-semibold transition-colors"
              >
                <FaHome size={13} />
                <span>Go to home</span>
              </a>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
