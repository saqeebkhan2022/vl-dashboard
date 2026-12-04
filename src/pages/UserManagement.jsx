import {useState} from 'react';
import {Users,Shield,KeyRound} from 'lucide-react';
import LegacyManage from './LegacyManage';
const heading='mb-4 flex flex-wrap items-center justify-between gap-3.5 [&_p]:mb-2.5 [&_p]:text-[#69768c] [&_h1]:mb-2.5 [&_h1]:text-[30px] [&_h1]:font-bold [&_h1]:tracking-[-.8px] [&_h1]:text-[#141d35]';
export default function UserManagement({user}){
  const [tab,T]=useState('users');
  const tabs=[['users','Users',Users],['roles','Roles',Shield],['permissions','Permissions',KeyRound]];
  return <><div className={heading}><div><span className="text-[10px] font-extrabold tracking-[.14em] text-[#8c713b]">ACCESS CONTROL</span><h1>User Management</h1><p>Manage user accounts, roles and assigned permissions.</p></div></div>
    <nav aria-label="User management tabs" className="mb-4 flex flex-wrap items-center gap-1 rounded-lg border border-[#e1e6ef] bg-white p-1.5">{tabs.map(([key,label,Icon])=><button type="button" key={key} aria-current={tab===key?'page':undefined} onClick={()=>T(key)} className={`inline-flex items-center gap-2 rounded px-3 py-2 text-sm font-medium ${tab===key?'bg-[#111a35] text-white':'text-[#45546d] hover:bg-slate-100'}`}><Icon size={16}/>{label}</button>)}</nav>
    <LegacyManage key={tab} kind={tab} user={user} embedded/>
  </>;
}

