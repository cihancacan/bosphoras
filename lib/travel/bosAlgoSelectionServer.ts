import {createIsolatedPortalSupabase} from '@/lib/portalSupabase';
import {selectedBosAlgoHotels,type BosAlgoSelectionRow,type BosAlgoHotel} from './bosAlgoHotelCatalog';
export async function loadBosAlgoSelection():Promise<BosAlgoHotel[]>{
 const {data,error}=await createIsolatedPortalSupabase().from('bosalgo_hotel_selection').select('hotel_id,active,position').eq('active',true).abortSignal(AbortSignal.timeout(4000));
 if(error||!data)throw Error('BosAlgo hotel selection unavailable');
 return selectedBosAlgoHotels(data as unknown as BosAlgoSelectionRow[]);
}
