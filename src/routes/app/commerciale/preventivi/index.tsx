import { createFileRoute } from '@tanstack/react-router';
import CommercialeQuotes from '@/pages/role-app/CommercialeQuotes';

export const Route = createFileRoute('/app/commerciale/preventivi/')({
  component: CommercialeQuotes,
});
