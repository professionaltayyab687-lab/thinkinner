import { RouterProvider } from 'react-router';

import { AppProviders } from '@/app/providers/app-providers';
import { router } from '@/app/routes/router';

export default function App() {
  return (
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>
  );
}
