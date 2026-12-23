import {Raleway} from 'next/font/google';
import presentation from '@/components/travel/TravelCollectionPresentation.module.css';
const raleway=Raleway({subsets:['latin','latin-ext'],variable:'--font-travel-booking',display:'swap'});
export default function ClubLayout({children}:{children:React.ReactNode}){return <div className={`${raleway.variable} ${presentation.page}`}>{children}</div>;}
