import { LandingPage } from '../features/landing/ui/pages/LandingPage.jsx';
import { RequestPage } from '../features/requests/ui/pages/RequestPage.jsx';
import { SupplierPortalPage } from '../features/suppliers/ui/pages/SupplierPortalPage.jsx';
import { WhatsappPage } from '../features/whatsapp/ui/pages/WhatsappPage.jsx';
import { NotFoundPage } from './NotFoundPage.jsx';

export const routes = [
  {
    path: '/',
    element: <LandingPage />,
  },
  {
    path: '/request',
    element: <RequestPage />,
  },
  {
    path: '/supplier',
    element: <SupplierPortalPage />,
  },
  {
    path: '/whatsapp',
    element: <WhatsappPage />,
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
];
