export const SUPABASE_URL='https://icfpvxfabwyxfdpaujia.supabase.co';
export const SUPABASE_KEY='sb_publishable_xrdj-fbMH7C5tLQCrxfkDQ_7dVm82Qt';
let clientPromise;
export function getSupabase(){return clientPromise??=import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm').then(({createClient})=>createClient(SUPABASE_URL,SUPABASE_KEY));}
export async function getPlayer(){const client=await getSupabase();const {data,error}=await client.auth.getSession();if(error)throw error;if(data.session)return data.session.user;const result=await client.auth.signInAnonymously();if(result.error)throw result.error;return result.data.user;}
