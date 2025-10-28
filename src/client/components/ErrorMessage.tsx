interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
  onDismiss?: () => void;
}

export const ErrorMessage = ({ message, onRetry, onDismiss }: ErrorMessageProps) => {
  return (
    <div className="flex flex-col items-center justify-center p-6 max-w-md mx-auto">
      <div className="bg-red-50 border-2 border-red-200 rounded-lg p-6 w-full">
        <div className="flex items-start gap-3 mb-4">
          <span className="text-2xl flex-shrink-0">❌</span>
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-red-800 mb-1">Error</h3>
            <p className="text-sm text-red-700 break-words">{message}</p>
          </div>
        </div>
        
        <div className="flex gap-2">
          {onRetry && (
            <button
              onClick={onRetry}
              className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 active:bg-red-800 font-medium text-sm"
            >
              Try Again
            </button>
          )}
          {onDismiss && (
            <button
              onClick={onDismiss}
              className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 active:bg-gray-400 font-medium text-sm"
            >
              Dismiss
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
