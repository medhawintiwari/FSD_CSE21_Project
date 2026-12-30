import { Toaster, toast as sonnerToast } from 'sonner';

const stableToast = {
  success: (msg) => sonnerToast.success(msg),
  error: (msg) => sonnerToast.error(msg),
  info: (msg) => sonnerToast(msg),
};

export function ToastProvider({ children }) {
  return (
    <>
      {children}
      <Toaster
        position="bottom-right"
        theme="dark"
        richColors={false}
        toastOptions={{
          style: {
            background: 'rgba(18, 18, 18, 0.82)',
            backdropFilter: 'blur(16px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            color: '#F5F5F5',
            borderRadius: '12px',
            fontSize: '13px',
            fontFamily: 'Inter, system-ui, sans-serif',
          },
        }}
      />
    </>
  );
}

export function useToast() {
  return stableToast;
}
