import type { Metadata } from 'next';
import ClubAccount from '../ClubAccount';
import ClubShell from '../ClubShell';
import { clubPublicConfig } from '@/lib/club/server';
export const dynamic='force-dynamic';
export const metadata:Metadata={title:'Activer mon pass | Bosphoras',robots:{index:false,follow:false}};
export default function Page(){return <ClubShell locale="fr" path="/club"><ClubAccount config={clubPublicConfig()} activate={true}/></ClubShell>;}
