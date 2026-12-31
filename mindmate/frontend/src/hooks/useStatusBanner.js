import { useCallback, useState } from 'react';

export function useStatusBanner() {
  const [status, setStatus] = useState(null);

  const showError = useCallback((message) => {
    setStatus({ type: 'error', message });
  }, []);

  const showSuccess = useCallback((message) => {
    setStatus({ type: 'success', message });
  }, []);

  const clearStatus = useCallback(() => {
    setStatus(null);
  }, []);

  return { status, showError, showSuccess, clearStatus };
}
