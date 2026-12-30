import { Toaster, toast as sonnerToast } from 'sonner';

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
            background: 'rgba(22, 22, 22, 0.92)',
            backdropFilter: 'blur(12px)',
            border: '1px solid #2A2A2A',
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
  return {
    success: (msg) => sonnerToast.success(msg),
    error: (msg) => sonnerToast.error(msg),
    info: (msg) => sonnerToast(msg),
  };
}
