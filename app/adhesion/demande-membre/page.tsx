import { MembershipApplicationLocalizedPage } from '@/components/MembershipApplicationLocalizedPage';
import { PrivateAccessApplicationNotice } from '@/components/PrivateAccessApplicationNotice';

export const metadata = {
  title: 'Demande membre | Bosphoras Private Access',
  description: 'Demande membre Bosphoras Private Access.',
  alternates: {canonical:'https://www.bosphoras.com/adhesion/demande-membre',languages:{fr:'https://www.bosphoras.com/adhesion/demande-membre',en:'https://www.bosphoras.com/en/membership/application',ru:'https://www.bosphoras.com/ru/chlenstvo/zayavka',ar:'https://www.bosphoras.com/ar/عضوية/طلب'}},
};

export default function DemandeMembrePage() {
  return <><MembershipApplicationLocalizedPage locale="fr" /><PrivateAccessApplicationNotice locale="fr" /></>;
}
