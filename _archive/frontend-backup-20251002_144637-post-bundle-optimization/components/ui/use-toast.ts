import { useCallback, useState } from 'react';

interface Toast {
  id: string;
  title?: string;
  description?: string;
  variant?: 'default' | 'destructive' | 'success';
  duration?: number;
}

interface ToastState {
  toasts: Toast[];
}

let toastCount = 0;

export const useToast = () => {
  const [state, setState] = useState<ToastState>({ toasts: [] });

  const toast = useCallback(
    ({ title, description, variant = 'default', duration = 5000 }: Omit<Toast, 'id'>) => {
      const id = (++toastCount).toString();
      const newToast: Toast = { id, title, description, variant, duration };

      setState((prev) => ({
        toasts: [...prev.toasts, newToast],
      }));

      // Auto remove after duration
      setTimeout(() => {
        setState((prev) => ({
          toasts: prev.toasts.filter((t) => t.id !== id),
        }));
      }, duration);

      return {
        id,
        dismiss: () => {
          setState((prev) => ({
            toasts: prev.toasts.filter((t) => t.id !== id),
          }));
        },
      };
    },
    []
  );

  const dismiss = useCallback((toastId: string) => {
    setState((prev) => ({
      toasts: prev.toasts.filter((t) => t.id !== toastId),
    }));
  }, []);

  return {
    toast,
    dismiss,
    toasts: state.toasts,
  };
};
