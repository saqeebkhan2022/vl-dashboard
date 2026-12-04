import {useState,useCallback,useEffect} from 'react';
import {Plus,Pencil,Trash2,Users,Shield,KeyRound} from 'lucide-react';
import slugify from 'slugify';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import {RichEditor,CoverImage,ArticlePreview} from '../components/ArticleEditor';
import {api} from '../api';

const configs={
  users:{title:'Users',endpoint:'/auth/users',dateKey:'created_at',dateLabel:'Created',fields:[['name','Name'],['email','Email','email'],['password','Password','password'],['role','Role','role'],['active','Active','checkbox']],cols:[['name','Name'],['email','Email'],['role','Role'],['active','Status'],['created_at','Created']]},
  roles:{title:'Roles',endpoint:'/access/roles',fields:[['code','Role code'],['label','Role name'],['permissions','Permissions','permissions']],cols:[['code','Role code'],['label','Role name'],['permissions','Permissions']]},
  permissions:{title:'Permissions',endpoint:'/access/permissions',fields:[],cols:[['code','Permission code'],['label','Permission name']]},
  careers:{title:'Careers',endpoint:'/careers/manage',dateKey:'posted',dateLabel:'Posted',fields:[['title','Job title'],['dept','Department'],['type','Employment type',['Full-time','Part-time','Contract','Internship']],['posted','Posted date','date'],['summary','Job description','textarea'],['published','Published','checkbox']],cols:[['title','Job title'],['dept','Department'],['type','Employment type'],['posted','Posted'],['published','Status']]},
  articles:{title:'Articles',endpoint:'/articles/manage',dateKey:'updated_at',dateLabel:'Updated',fields:[['title','Article title'],['slug','SEO URL slug','slug'],['description','Meta description','textarea'],['image','Cover image','image'],['body','Article content','richtext'],['tags','Hashtags / keywords, comma separated'],['language','Language',['en','ar','hi']],['published','Published','checkbox']],cols:[['title','Title'],['slug','Slug'],['language','Language'],['tags','Keywords'],['updated_at','Updated'],['published','Status']]},
};
const field='w-full min-w-0 rounded border border-[#cbd5e1] bg-white px-3 py-2.5 text-sm text-[#25314a] focus:border-[#111a35] focus:outline-none focus:ring-1 focus:ring-[#111a35]/10';
const primary='inline-flex items-center justify-center gap-2 rounded bg-[#17233e] px-[13px] py-[9px] font-semibold text-white hover:bg-[#293653] disabled:opacity-50';
const secondary='inline-flex items-center justify-center gap-2 rounded border border-[#dce2ec] bg-white px-[13px] py-[9px] font-semibold text-[#263652] hover:bg-slate-50';
const action='inline-flex items-center justify-center rounded bg-[#f1f5f9] p-2 text-[#263652] hover:bg-[#e2e8f0]';
const errorClass='my-2.5 rounded bg-[#fff1f1] p-3 text-[#a32222]';
const heading='mb-6 flex flex-wrap items-center justify-between gap-3.5 [&_p]:mb-2.5 [&_p]:text-[#69768c] [&_h1]:mb-2.5 [&_h1]:text-[30px] [&_h1]:font-bold [&_h1]:tracking-[-.8px] [&_h1]:text-[#141d35]';
const dubaiDate=(v)=>{if(!v)return '';if(/^\d{4}-\d{2}-\d{2}$/.test(String(v)))return String(v);const date=new Date(v);if(!Number.isFinite(+date))return '';const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Dubai',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date).map(x=>[x.type,x.value]));return `${p.year}-${p.month}-${p.day}`;};
const showDate=(v,dateOnly=false)=>{if(!v)return '—';if(dateOnly){const d=dubaiDate(v);return d?d.split('-').reverse().join('/'):'—';}const d=new Date(v);return Number.isFinite(+d)?d.toLocaleString('en-GB',{timeZone:'Asia/Dubai'}):'—';};
const makeSlug=v=>slugify(String(v||''),{lower:true,strict:true,trim:true}).slice(0,100).replace(/-+$/,'');
const badge=(value,positive)=><span className={'inline-block rounded px-2 py-1 text-[11px] font-semibold '+(positive?'bg-[#e4f5eb] text-[#246b44]':'bg-[#f1f5f9] text-[#64748b]')}>{value}</span>;

export default function LegacyManage({kind,user,embedded=false}){
  const c=configs[kind];
  const [selected,S]=useState(null),[form,F]=useState({}),[rev,R]=useState(0),[error,E]=useState(''),[busy,B]=useState(false),[roles,RS]=useState([]),[permissions,PS]=useState([]),[remove,D]=useState(null),[autoSlug,AS]=useState(true),[loadingRecord,LR]=useState(false);
  const canEdit=kind!=='permissions'&&(kind!=='roles'||user?.role==='SUPER_ADMIN');
  const deletable=['articles','careers'].includes(kind);
  const editableRow=x=>canEdit&&!(kind==='roles'&&x.code==='SUPER_ADMIN')&&!(kind==='users'&&(x.role==='SUPER_ADMIN'||String(x.id)===String(user?.id)));
  useEffect(()=>{let live=true;if(kind==='users')api('/access/roles').then(x=>{if(live)RS(x.filter(r=>r.code!=='SUPER_ADMIN'))}).catch(e=>{if(live)E(e.message)});if(kind==='roles'&&canEdit)api('/access/permissions').then(x=>{if(live)PS(x)}).catch(e=>{if(live)E(e.message)});return()=>{live=false};},[kind,canEdit]);
  const load=useCallback(async({search,status,page,limit,dateFrom='',dateTo=''})=>{let rows=await api(c.endpoint);const term=search.toLowerCase().trim();rows=rows.filter(x=>{const matches=c.cols.some(([k])=>String(x[k]??'').toLowerCase().includes(term));const currentStatus=kind==='users'?(x.active?'Active':'Inactive'):(x.published?'Published':'Draft');const date=c.dateKey?dubaiDate(x[c.dateKey]):'';return matches&&(!status||status===currentStatus)&&(!dateFrom||date&&date>=dateFrom)&&(!dateTo||date&&date<=dateTo);});return {rows:rows.slice((page-1)*limit,page*limit),total:rows.length};},[c,kind]);
  async function open(row){
    if(row&&!editableRow(row))return;E('');
    if(row&&kind==='articles'){LR(true);try{row=await api(`${c.endpoint}/${row.id}`);}catch(e){E(e.message);return;}finally{LR(false);}}
    AS(!row);
    S(row||{});
    F(row?{...row,password:'',posted:dubaiDate(row.posted),tags:Array.isArray(row.tags)?row.tags.join(', '):String(row.tags||''),body_format:row.body_format||'text'}:{active:true,role:roles.find(r=>r.code==='ADMIN')?.code||roles[0]?.code||'',permissions:[],language:'en',type:'Full-time',posted:dubaiDate(new Date()),published:false,body_format:'html',image:null});
  }
  function change(k,v){F(x=>{const next={...x,[k]:v};if(kind==='articles'&&k==='title'&&autoSlug)next.slug=makeSlug(v);return next});}
  const editing=!!(selected?.id||selected?.code);
  async function save(e){e.preventDefault();B(true);E('');try{let body={...form};if(kind==='articles'){body={slug:form.slug,title:form.title,description:form.description,body:form.body||'',body_format:form.body_format||'html',image:form.image||null,tags:String(form.tags||'').split(',').map(x=>x.trim().replace(/^#/, '')).filter(Boolean),language:form.language,published:!!form.published};if(!body.slug)throw new Error('Enter a valid URL slug.');}if(kind==='users'&&editing)body={name:form.name,role:form.role,active:!!form.active,password:form.password||undefined};if(kind==='users'&&!body.role)throw new Error('Select a role.');const url=editing?(kind==='users'?'/access/users/'+selected.id:c.endpoint+'/'+encodeURIComponent(selected.id||selected.code)):c.endpoint;await api(url,{method:editing?'PUT':'POST',body:JSON.stringify(body)});S(null);R(x=>x+1);}catch(e){E(e.message);}finally{B(false);}}
  async function deleteRecord(){B(true);E('');try{await api(c.endpoint+'/'+remove.id,{method:'DELETE'});D(null);R(x=>x+1);}catch(e){E(e.message);}finally{B(false);}}
  const columns=c.cols.map(([k,label])=>({key:k,label,width:({users:{name:'20%',email:'27%',role:'17%',active:'10%'},roles:{code:'20%',label:'20%'},permissions:{code:'40%'}}[kind]||{})[k],render:x=>k==='published'?badge(x[k]?'Published':'Draft',x[k]):k==='active'?badge(x[k]?'Active':'Inactive',x[k]):k===c.dateKey?showDate(x[k],k==='posted'):k==='permissions'?<div className="flex flex-wrap gap-1">{(x[k]||[]).map(code=><span key={code} className="rounded bg-[#f1f5f9] px-1.5 py-0.5 text-[11px] font-medium text-[#25314a] [overflow-wrap:anywhere]">{code}</span>)}</div>:Array.isArray(x[k])?x[k].join(', '):String(x[k]??'—')}));
  if(canEdit)columns.push({key:'actions',label:'Actions',width:deletable?'90px':'85px',action:true,render:x=><div className="flex flex-wrap items-center gap-1.5"><button type="button" className={action} disabled={!editableRow(x)||loadingRecord} onClick={()=>open(x)} title="Edit" aria-label="Edit"><Pencil size={15}/></button>{deletable&&<button type="button" className="inline-flex items-center justify-center rounded bg-[#fff5f5] p-2 text-[#a32121] hover:bg-red-100" onClick={()=>{E('');D(x)}} title="Delete" aria-label="Delete"><Trash2 size={15}/></button>}</div>});
  return <>
    <div className={embedded?'mb-3 flex flex-wrap items-center justify-between gap-3':heading}><div>{!embedded&&<span className="text-[10px] font-extrabold tracking-[.14em] text-[#8c713b]">MANAGEMENT</span>}{embedded?<h2 className="text-lg font-bold text-[#141d35]">{c.title}</h2>:<h1>{c.title}</h1>}<p className="text-sm text-[#69768c]">{kind==='permissions'?'Application permission codes. Assign them to roles in the Roles tab.':kind==='roles'?'Assign permissions to each role. Super Admin access is protected.':kind==='articles'?'Create and publish articles with a cover image and SEO URL.':kind==='users'?'Create accounts and assign roles.':'Manage job vacancies and publishing.'}</p></div>{canEdit&&<button type="button" className={primary} disabled={loadingRecord} onClick={()=>open()}><Plus size={17}/> Create {kind==='careers'?'vacancy':kind==='articles'?'article':kind==='roles'?'role':'user'}</button>}</div>
    {error&&!selected&&!remove&&<p role="alert" className={errorClass}>{error}</p>}
    {loadingRecord&&<p className="mb-2 text-sm text-slate-500">Loading article…</p>}
    <DataTable dateRange={!!c.dateKey} dateLabel={c.dateLabel} onRowClick={canEdit?x=>{if(!loadingRecord)open(x)}:undefined} load={load} refresh={rev} filters={deletable?['Published','Draft']:kind==='users'?['Active','Inactive']:[]} columns={columns}/>
    {selected&&<Modal title={(editing?'Edit ':'Create ')+(kind==='careers'?'vacancy':kind==='articles'?'article':kind==='roles'?'role':'user')} close={()=>!busy&&S(null)}>
      <form className="grid gap-4 p-4 sm:p-6" onSubmit={save}>
        {c.fields.map(([k,label,t])=>{if(kind==='users'&&k==='active'&&!editing)return null;return <div key={k} className="grid min-w-0 gap-1.5"><label htmlFor={`field-${k}`} className="text-[13px] font-semibold text-[#25314a]">{label}</label>
          {t==='permissions'?<div className="grid grid-cols-1 gap-2 sm:grid-cols-2">{permissions.map(p=><label key={p.code} className="flex min-w-0 items-start gap-2 rounded bg-[#f4f6fa] p-2.5 text-sm"><input type="checkbox" className="mt-1 size-4 shrink-0 accent-[#111a35]" checked={(form[k]||[]).includes(p.code)} onChange={e=>change(k,e.target.checked?[...(form[k]||[]),p.code]:(form[k]||[]).filter(x=>x!==p.code))}/><span className="min-w-0"><span className="block font-medium">{p.label}</span><span className="block text-[11px] text-[#64748b] [overflow-wrap:anywhere]">{p.code}</span></span></label>)}</div>
          :t==='checkbox'?<input id={`field-${k}`} type="checkbox" className="size-5 accent-[#111a35]" checked={!!form[k]} onChange={e=>change(k,e.target.checked)}/>
          :t==='role'||Array.isArray(t)?<select id={`field-${k}`} required className={field} value={form[k]||''} onChange={e=>change(k,e.target.value)}><option value="" disabled>Select {label.toLowerCase()}</option>{(t==='role'?roles.map(r=>r.code):t).map(x=><option key={x} value={x}>{x}</option>)}</select>
          :t==='textarea'?<textarea id={`field-${k}`} className={field} required rows={4} maxLength={k==='description'?320:4000} value={form[k]||''} onChange={e=>change(k,e.target.value)}/>
          :t==='richtext'?<RichEditor value={form[k]||''} format={form.body_format} onChange={html=>F(x=>({...x,body:html,body_format:'html'}))}/>
          :t==='image'?<CoverImage value={form.image} onChange={v=>change(k,v)} onError={E}/>
          :t==='slug'?<><div className="flex flex-wrap gap-2"><input id={`field-${k}`} className={field+' flex-1'} required maxLength={100} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value={form.slug||''} onChange={e=>{AS(false);change(k,e.target.value)}}/><button type="button" className={secondary} onClick={()=>{AS(true);change(k,makeSlug(form.title));}}>Generate slug</button></div><span className="text-xs text-[#64748b] [overflow-wrap:anywhere]">/articles/{form.slug||'your-slug'} {autoSlug?'· Updates with title':'· Custom slug'}</span></>
          :<input id={`field-${k}`} className={field} type={t||'text'} required={k!=='tags'&&!(k==='password'&&editing)} minLength={k==='password'&&(!editing||form[k])?12:undefined} maxLength={k==='password'?72:k==='code'?40:k==='title'?(kind==='articles'?180:150):undefined} disabled={editing&&['email','code'].includes(k)} value={form[k]||''} onChange={e=>change(k,k==='code'?e.target.value.toUpperCase().replace(/[^A-Z0-9_]/g,'_'):e.target.value)}/>}
        </div>})}
        {kind==='articles'&&<ArticlePreview form={form}/>}
        {error&&<p role="alert" className={errorClass}>{error}</p>}
        <div className="flex flex-wrap justify-end gap-2.5"><button type="button" className={secondary} onClick={()=>S(null)} disabled={busy}>Cancel</button><button type="submit" className={primary} disabled={busy}>{busy?'Saving…':'Save changes'}</button></div>
      </form>
    </Modal>}
    {remove&&<Modal title="Confirm deletion" close={()=>!busy&&D(null)}><div className="grid gap-4 p-6"><p>Delete {remove.title}? This removes the public listing.</p><div className="flex flex-wrap justify-end gap-2.5"><button type="button" className={secondary} onClick={()=>D(null)} disabled={busy}>Cancel</button><button type="button" className="rounded bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-700" disabled={busy} onClick={deleteRecord}>Delete record</button></div>{error&&<p role="alert" className={errorClass}>{error}</p>}</div></Modal>}
  </>;
}
