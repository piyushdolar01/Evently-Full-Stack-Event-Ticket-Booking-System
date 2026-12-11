const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
export function getToken(){ return localStorage.getItem('evently_token'); }
export async function request<T>(path:string, options:RequestInit = {}):Promise<T>{
  const token=getToken();
  const response=await fetch(`${API}${path}`,{...options,headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`} : {}),...options.headers}});
  if(response.status===204) return undefined as T;
  const data=await response.json().catch(()=>({message:'Unexpected server response'}));
  if(!response.ok) throw new Error(data.message || 'Request failed');
  return data as T;
}
