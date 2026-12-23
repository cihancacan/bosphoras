import 'server-only';
import type {SupabaseClient} from '@supabase/supabase-js';
export async function activeClubMembership(db:SupabaseClient,userId:string){
 const now=new Date().toISOString();
 const {data,error}=await db.from('club_memberships').select('id,starts_at,ends_at').eq('user_id',userId).eq('status','active').lte('starts_at',now).gt('ends_at',now).order('ends_at',{ascending:false}).limit(1).maybeSingle();
 if(error)throw new Error('membership_lookup_failed');
 return data??null;
}
