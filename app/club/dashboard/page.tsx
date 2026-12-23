import type { Metadata } from 'next';
import ClubAccount from '../ClubAccount';
import { clubPublicConfig } from '@/lib/club/server';
import {clubCheckoutEnabled} from '@/lib/club/stripe';
import {clubPrice,formatClubPrice} from '../pricing';
export const dynamic='force-dynamic';
export const metadata:Metadata={title:'Mon espace Club | Bosphoras',robots:{index:false,follow:false}};
export default async function Page(){const price=await clubPrice();return <ClubAccount config={clubPublicConfig()} activate={false} checkout={clubCheckoutEnabled(price.currency)?{...price,label:formatClubPrice(price)}:undefined}/>;}
