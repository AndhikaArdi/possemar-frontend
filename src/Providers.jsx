import { QueryClientProvider } from '@tanstack/react-query';
import queryClient from '@apis/queryClient';

const Providers = ({ children }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

export default Providers;
