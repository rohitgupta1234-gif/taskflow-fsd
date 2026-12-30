import { useCallback, useRef, useState } from 'react';
import { ToastMessage } from '../types/task';

export function useToasts() {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const timersRef = useRef<Map<string, number>>(new Map());

  const dismissToast = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const addToast = useCallback(
    (type: ToastMessage['type'], message: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setToasts((prev) => [...prev, { id, type, message }]);

      const timer = window.setTimeout(() => {
        dismissToast(id);
      }, 3600);
      timersRef.current.set(id, timer);
    },
    [dismissToast]
  );

  return { toasts, addToast, dismissToast };
}
