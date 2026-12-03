import { QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import queryClient from '@apis/queryClient';
import { DURASI_TOAST_MS, GAYA_TOAST } from '@helpers/notifikasi';

const Providers = ({ children }) => (
  <QueryClientProvider client={queryClient}>
    {children}
    <Toaster position="top-center" toastOptions={{ duration: DURASI_TOAST_MS, ...GAYA_TOAST }} />
  </QueryClientProvider>
);

export default Providers;
