import { LogIn } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AppHeader } from '../../components/common';
import { usePrototype } from '../../stores/usePrototype';
export default function Login(){const nav=useNavigate(),s=usePrototype();return <div className="app-page"><AppHeader title="登录"/><div className="placeholder-page"><LogIn/><h2>欢迎回来</h2><p>登录后继续查看通知</p><button className="app-primary" onClick={()=>{s.setFault('login',false);nav('/notifications?tab=messages');}}>模拟登录</button></div></div>;}
