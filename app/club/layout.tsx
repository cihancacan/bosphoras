import { Raleway } from 'next/font/google';
import { BosphorasTravelGuideHeader, BosphorasTravelFooter } from '@/components/travel/BosphorasTravelChrome';
import presentation from '@/components/travel/TravelCollectionPresentation.module.css';
const raleway = Raleway({subsets:['latin','latin-ext'],variable:'--font-travel-booking',display:'swap'});
export default function ClubLayout({children}:{children:React.ReactNode}){
 return <div lang="fr" className={`${raleway.variable} ${presentation.page}`}><BosphorasTravelGuideHeader locale="fr" slug="" allowedLanguages={['fr']}/>{children}<BosphorasTravelFooter locale="fr" bookingSupport/></div>;
}
