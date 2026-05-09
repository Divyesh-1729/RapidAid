import toast from 'react-hot-toast';

export const useToast = () => ({
  success: (msg) => toast.success(msg, { duration: 3000 }),
  error: (msg) => toast.error(msg, { duration: 4000 }),
  warning: (msg) => toast(msg, { icon: '⚠️', duration: 4000 }),
  info: (msg) => toast(msg, { icon: 'ℹ️', duration: 3000 }),
  loading: (msg) => toast.loading(msg),
  dismiss: (id) => toast.dismiss(id),
});

