import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import useCrud from '../hooks/useCrud';
import {PageHeading,RowActions,Field,TextField,DeleteDialog,field,primary,secondary,errorClass,badge,showDate} from '../components/managementUi';
import {useState} from 'react';
import {api} from '../api';
import {RichEditor,CoverImage,ArticlePreview} from '../components/ArticleEditor';
const config={endpoint:'/articles/manage',searchKeys:['title','created_by_name','language','tags','updated_at','published'],dateKey:'updated_at',statusOf:r=>r.published?'Published':'Draft',detail:true,initial:()=>({title:'',description:'',image:null,body:'',tags:'',language:'en',body_format:'html',published:false,featured:false}),fromRow:r=>({...r,tags:Array.isArray(r.tags)?r.tags.join(', '):String(r.tags||''),body_format:r.body_format||'text'}),toBody:(f,published)=>({title:f.title,description:f.description||'',body:f.body||'',body_format:f.body_format||'html',image:f.image===null?null:f.image?.startsWith('data:')?f.image:undefined,tags:String(f.tags||'').split(',').map(x=>x.trim().replace(/^#/, '')).filter(Boolean),language:f.language,published,featured:!!f.featured})};
export default function Article(){
  const m=useCrud(config),f=m.form;
  const [view,V]=useState(null),[viewLoading,VL]=useState(false);
  async function inspect(row){if(viewLoading)return;VL(true);m.setError('');try{V(await api(`/articles/manage/${row.id}`));}catch(e){m.setError(e.message);}finally{VL(false);}}
  function open(row){if(m.loadingRecord)return;return m.open(row);}
  function change(k,v){m.change(k,v);}
  const columns=[{key:'title',label:'Title'},{key:'created_by_name',label:'Posted by',render:r=>r.created_by_name||r.created_by||'—'},{key:'language',label:'Language',width:'100px',render:r=>({en:'English',ar:'Arabic',hi:'Hindi'})[r.language]||r.language},{key:'tags',label:'Keywords',render:r=><span className="block max-w-[280px] truncate" title={(r.tags||[]).join(', ')}>{(r.tags||[]).slice(0,3).join(', ')}{r.tags?.length>3?' +'+(r.tags.length-3):''}</span>},{key:'updated_at',label:'Updated',render:r=>showDate(r.updated_at)},{key:'published',label:'Status',width:'108px',render:r=><span className="whitespace-nowrap [overflow-wrap:normal] [&_span]:whitespace-nowrap [&_span]:[overflow-wrap:normal]">{badge(r.published?'Published':'Draft',r.published)}</span>},{key:'actions',label:'Actions',width:'132px',action:true,render:r=><RowActions row={r} onView={inspect} onEdit={open} onDelete={m.askDelete} busy={m.loadingRecord||m.busy||viewLoading}/>}];
  return <>
    <PageHeading title="Articles" description="Create and publish articles with a cover image and SEO metadata." singular="article" onCreate={()=>open()} busy={m.loadingRecord}/>
    {m.error&&!m.selected&&!m.remove&&<p role="alert" className={errorClass}>{m.error}</p>}
    {m.loadingRecord&&<p className="mb-2 text-sm text-slate-500">Loading article…</p>}
    <DataTable dateRange dateLabel="Updated" onRowClick={inspect} load={m.load} refresh={m.revision} filters={['Published','Draft']} columns={columns}/>
    {view&&<Modal title="Article details" close={()=>V(null)} wide><div className="grid gap-4 p-5"><div className="flex flex-wrap gap-3 text-xs text-slate-500"><span>Created by: {view.created_by_name||view.created_by||'—'}</span><span>Last edited by: {view.updated_by||'—'}</span><span>Updated: {showDate(view.updated_at)}</span></div><ArticlePreview form={view} alwaysOpen/></div></Modal>}
    {m.selected&&<Modal title={(m.selected.id?'Edit ':'Create ')+'article'} close={m.close} wide><form className="grid gap-4 p-4 sm:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:items-start" onSubmit={m.save}>
      <div className="grid min-w-0 gap-4 lg:col-start-1 lg:row-start-1 lg:row-span-3 self-start">
        <Field name="image" label="Cover image"><CoverImage value={f.image} onChange={v=>change('image',v)} onError={m.setError}/></Field>
        <TextField name="tags" label="Hashtags / keywords" value={f.tags} onChange={change} required={false} placeholder="Forex, Trading, Markets"/>
        <Field name="language" label="Language"><select id="field-language" className={field} required value={f.language} onChange={e=>change('language',e.target.value)}>{Object.entries({en:'English',ar:'Arabic',hi:'Hindi'}).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></Field>
        <label className="flex items-start gap-2 rounded bg-slate-50 p-3 text-sm text-[#111a35]"><input type="checkbox" checked={!!f.featured} onChange={e=>change('featured',e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-[#111a35]"/><span><span className="block font-semibold">Enable featured</span><span className="block text-xs text-slate-500">Show on the website when published. Up to six newest featured articles are returned.</span></span></label>
      </div>
      <div className="lg:col-start-2"><TextField name="title" label="Article title" value={f.title} onChange={change} maxLength={180}/></div>
      <Field name="description" label="Meta description" className="lg:col-start-2"><textarea id="field-description" className={field} rows={3} maxLength={320} value={f.description||''} onChange={e=>change('description',e.target.value)} placeholder="Short SEO summary for search results and article cards"/><span className="text-xs text-slate-500">{(f.description||'').length}/320 · Recommended 150–160 characters</span></Field>
      <Field name="body" label="Article content" className="lg:col-start-2"><RichEditor value={f.body||''} format={f.body_format} onChange={html=>m.setForm(x=>({...x,body:html,body_format:'html'}))}/></Field>
      <div className="lg:col-span-2"><ArticlePreview form={f}/></div>
      {m.error&&<p role="alert" className={errorClass+' lg:col-span-full'}>{m.error}</p>}
      <div className="flex flex-wrap justify-end gap-2.5 border-t border-slate-100 pt-4 lg:col-span-full"><button type="button" className={secondary} onClick={m.close} disabled={m.busy}>Cancel</button><button type="submit" value="draft" className={secondary} disabled={m.busy}>Draft</button><button type="submit" value="publish" className={primary} disabled={m.busy}>Publish</button></div>
    </form></Modal>}
    {m.remove&&<DeleteDialog record={m.remove} busy={m.busy} error={m.error} onClose={m.closeDelete} onDelete={m.deleteRecord}/>}
  </>;
}
