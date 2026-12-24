import type {Metadata} from 'next';
import {clubPublicConfig} from '@/lib/club/server';
import ClubAdmin from './ClubAdmin';
export const dynamic='force-dynamic';
export const metadata:Metadata={title:'Administration Club | Bosphoras',robots:{index:false,follow:false}};
export default async function Page(){return <ClubAdmin config={await clubPublicConfig()}/>;}
