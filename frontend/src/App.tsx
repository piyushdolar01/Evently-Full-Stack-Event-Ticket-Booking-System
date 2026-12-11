import { BrowserRouter,Routes,Route,Navigate,useLocation } from 'react-router-dom';
import { ReactNode } from 'react';
import { AuthProvider,useAuth } from './context/AuthContext';
import { Layout } from './components/Layout';
import Discover from './pages/Discover';
import Auth from './pages/Auth';
import Bookings from './pages/Bookings';
import Admin from './pages/Admin';
function Guard({children,admin=false}:{children:ReactNode;admin?:boolean}){const {user,loading}=useAuth();const location=useLocation();if(loading)return <div className="p-20 text-center">Loading…</div>;if(!user)return <Navigate to="/login" state={{from:location.pathname}} replace/>;if(admin&&user.role!=='ADMIN')return <Navigate to="/" replace/>;return <>{children}</>}
function Routed(){return <Layout><Routes><Route path="/" element={<Discover/>}/><Route path="/login" element={<Auth mode="login"/>}/><Route path="/register" element={<Auth mode="register"/>}/><Route path="/bookings" element={<Guard><Bookings/></Guard>}/><Route path="/admin" element={<Guard admin><Admin/></Guard>}/><Route path="*" element={<Navigate to="/" replace/>}/></Routes></Layout>}
export default function App(){return <BrowserRouter><AuthProvider><Routed/></AuthProvider></BrowserRouter>}
