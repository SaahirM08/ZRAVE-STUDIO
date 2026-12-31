let token=''
export async function api(url,body,method){
  const r=await fetch(url,{method:method||(body?'POST':'GET'),body,headers:{'X-CSRF':token}})
  const j=await r.json().catch(()=>({error:'The server is not responding.'}))
  if(!r.ok) throw Error(j.error)
  if(j.csrf) token=j.csrf
  return j
}
