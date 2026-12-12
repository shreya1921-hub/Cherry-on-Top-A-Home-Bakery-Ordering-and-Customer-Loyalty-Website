
import { createContext, useContext, useCallback, useMemo, useEffect } from 'react'
import { API_URL } from '../config.js'
import useLocalStorage from '../hooks/useLocalStorage.js'

const AuthContext = createContext(null)
async function request(path,body){
  let res
  try{res=await fetch(`${API_URL}${path}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})}
  catch{throw new Error('Cannot reach the MySQL API. Start the project with npm run dev.')}
  const data=await res.json().catch(()=>({}))
  if(!res.ok)throw new Error(data.message||'Authentication failed.')
  return data
}
export function AuthProvider({children}){
  const [user,setUser]=useLocalStorage('cot_user',null)
  const [admin,setAdmin]=useLocalStorage('cot_admin',null)
  useEffect(()=>{if(user?.role==='admin'){setAdmin(user);setUser(null)}},[user,setUser,setAdmin])
  const signup=useCallback(async(details)=>{
    const created=await request('/auth/signup',details)
    setUser(created);return created
  },[setUser])
  const login=useCallback(async(identifier,password)=>{
    const account=await request('/auth/login',{identifier,password})
    if(account.role==='admin')setAdmin(account);else setUser(account)
    return account
  },[setUser,setAdmin])
  const logout=useCallback(()=>setUser(null),[setUser])
  const logoutAdmin=useCallback(()=>setAdmin(null),[setAdmin])
  const value=useMemo(()=>({user,admin,signup,login,logout,logoutAdmin}),[user,admin,signup,login,logout,logoutAdmin])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
export const useAuth=()=>useContext(AuthContext)
