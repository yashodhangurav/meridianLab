import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface BackendStatusBannerProps {
  error: string | null;
  loading: boolean;
  onRetry: () => void;
}

export const BackendStatusBanner: React.FC<BackendStatusBannerProps> = ({
  error,
  loading,
  onRetry,
}) => {
  if (!error) return null;

  return (
    <div
      role="alert"
      className="mb-20 p-14 rounded-[0.8rem] bg-status-error-bg border border-status-error-border text-status-error text-sm flex flex-wrap items-center justify-between gap-12"
    >
      <div className="flex items-center gap-x-10">
        <AlertCircle className="w-[1.6rem] h-[1.6rem] flex-shrink-0" />
        <span>{error}</span>
      </div>
      <button
        type="button"
        onClick={onRetry}
        disabled={loading}
        className="inline-flex items-center gap-x-6 px-12 py-6 rounded-xs bg-white border border-status-error-border text-status-error hover:bg-status-error hover:text-white text-xs font-medium transition-colors"
      >
        <RefreshCw className={`w-[1.3rem] h-[1.3rem] ${loading ? 'animate-spin' : ''}`} />
        <span>{loading ? 'Connecting...' : 'Retry'}</span>
      </button>
    </div>
  );
};
