import React from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Workbench from '../layouts/Workbench';
import NotificationPage from '../pages/notifications';
import Mine from '../pages/mine';
import Login from '../pages/login';
import CreationSpace from '../pages/creation/Space';
import Creation from '../pages/creation';
import Wallet from '../pages/wallet';
import Home from '../pages/home';
import Family from '../pages/family';
import '../styles/tokens.css';
import '../styles/global.css';
createRoot(document.getElementById('root')!).render(<React.StrictMode><HashRouter><Routes><Route element={<Workbench/>}><Route index element={<Navigate to="/notifications?tab=messages" replace/>}/><Route path="home" element={<Home/>}/><Route path="mine" element={<Mine/>}/><Route path="notifications" element={<NotificationPage/>}/><Route path="login" element={<Login/>}/><Route path="creation/space" element={<CreationSpace/>}/><Route path="creation" element={<Creation/>}/><Route path="creation/chat" element={<Creation/>}/><Route path="wallet" element={<Wallet/>}/><Route path="wallet/transactions" element={<Wallet/>}/><Route path="wallet/recharge" element={<Wallet/>}/><Route path="family/credits" element={<Family/>}/><Route path="*" element={<Navigate to="/notifications" replace/>}/></Route></Routes></HashRouter></React.StrictMode>);
import '../styles/reference-ui.css';
import '../styles/final-ui.css';

import '../styles/space-ui.css';
