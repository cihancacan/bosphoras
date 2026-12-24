import type { Metadata } from 'next';
import ClubAccount from '../ClubAccount';
import ClubShell,{resolveClubLocale} from '../ClubShell';
import { clubPublicConfig } from '@/lib/club/server';
export const dynamic='force-dynamic';
export const metadata:Metadata={title:'Activer mon pass | Bosphoras',robots:{index:false,follow:false}};
export default async function Page({searchParams}:{searchParams?:{lang?:string|string[]}}){const locale=resolveClubLocale(searchParams?.lang);return <ClubShell locale={locale} path="/club/activate"><ClubAccount config={await clubPublicConfig()} activate={true} locale={locale}/></ClubShell>;}
