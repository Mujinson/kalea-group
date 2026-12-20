import { createFileRoute } from '@tanstack/react-router';
import IbridoCommissioni from '@/pages/role-app/IbridoCommissioni';

export const Route = createFileRoute('/app/ibrido/commissioni/')({
  component: IbridoCommissioni,
});
