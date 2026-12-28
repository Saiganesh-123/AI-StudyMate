import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { aiApi } from '../api/services';

const AiStatusContext = createContext(null);

export function AiStatusProvider({ children }) {
  const [status, setStatus] = useState({
    configured: false,
    provider: 'gemini',
    model: '',
    message: '',
    checked: false,
  });

  const checkStatus = useCallback(async () => {
    try {
      const data = await aiApi.getStatus();
      setStatus({ ...data, checked: true });
    } catch {
      setStatus({
        configured: false,
        provider: 'unknown',
        model: '',
        message: 'Could not verify backend AI status. Ensure the Spring Boot server is running.',
        checked: true,
      });
    }
  }, []);

  useEffect(() => {
    checkStatus();
  }, [checkStatus]);

  return (
    <AiStatusContext.Provider value={{ aiStatus: status, refreshAiStatus: checkStatus }}>
      {children}
    </AiStatusContext.Provider>
  );
}

export function useAiStatus() {
  const ctx = useContext(AiStatusContext);
  if (!ctx) throw new Error('useAiStatus must be used inside AiStatusProvider');
  return ctx;
}
