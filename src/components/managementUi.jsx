import {Plus,Pencil,Trash2,ExternalLink,Eye} from 'lucide-react';
import Modal from './Modal';
export const field='w-full min-w-0 rounded border border-[#cbd5e1] bg-white px-3 py-2.5 text-sm text-[#25314a] focus:border-[#111a35] focus:outline-none focus:ring-1 focus:ring-[#111a35]/10';
export const primary='inline-flex items-center justify-center gap-2 rounded bg-[#17233e] px-[13px] py-[9px] font-semibold text-white hover:bg-[#293653] disabled:opacity-50';
export const secondary='inline-flex items-center justify-center gap-2 rounded border border-[#dce2ec] bg-white px-[13px] py-[9px] font-semibold text-[#263652] hover:bg-slate-50';
export const action='inline-flex items-center justify-center rounded bg-[#f1f5f9] p-2 text-[#263652] hover:bg-[#e2e8f0]';
export const errorClass='my-2.5 rounded bg-[#fff1f1] p-3 text-[#a32222]';
export const heading='mb-4 flex flex-wrap items-center justify-between gap-3.5 [&_p]:mb-2.5 [&_p]:text-[#69768c] [&_h1]:mb-2.5 [&_h1]:text-[30px] [&_h1]:font-bold [&_h1]:tracking-[-.8px] [&_h1]:text-[#141d35]';
export const dubaiDate=(v)=>{if(!v)return '';if(/^\d{4}-\d{2}-\d{2}$/.test(String(v)))return String(v);const date=new Date(v);if(!Number.isFinite(+date))return '';const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Dubai',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date).map(x=>[x.type,x.value]));return `${p.year}-${p.month}-${p.day}`;};
export const showDate=(v,dateOnly=false)=>{if(!v)return '—';if(dateOnly){const d=dubaiDate(v);return d?d.split('-').reverse().join('/'):'—';}const d=new Date(v);return Number.isFinite(+d)?d.toLocaleString('en-GB',{timeZone:'Asia/Dubai'}):'—';};
export const badge=(value,positive)=><span className={'inline-block rounded px-2 py-1 text-[11px] font-semibold '+(positive?'bg-[#e4f5eb] text-[#246b44]':'bg-[#f1f5f9] text-[#64748b]')}>{value}</span>;
export function PageHeading({title,description,singular,onCreate,busy}) {
  return <div className={heading}><div><span className="text-[10px] font-extrabold tracking-[.14em] text-[#8c713b]">MANAGEMENT</span><h1>{title}</h1><p className="text-sm text-[#69768c]">{description}</p></div><button type="button" className={primary} disabled={busy} onClick={onCreate}><Plus size={17}/> Create {singular}</button></div>;
}
export function RowActions({row,onView,onEdit,onDelete,busy}) {
  return <div className="flex flex-wrap items-center gap-1">{onView&&<button type="button" className={action} disabled={busy} onClick={()=>onView(row)} title="View" aria-label="View"><Eye size={15}/></button>}<button type="button" className={action} disabled={busy} onClick={()=>onEdit(row)} title="Edit" aria-label="Edit"><Pencil size={15}/></button><button type="button" className="inline-flex items-center justify-center rounded bg-[#fff5f5] p-2 text-[#a32121] hover:bg-red-100" disabled={busy} onClick={()=>onDelete(row)} title="Delete" aria-label="Delete"><Trash2 size={15}/></button></div>;
}
export function LinkCell({href,children}) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex max-w-full items-center gap-1 text-[#25314a] underline"><span className="truncate">{children||href}</span><ExternalLink size={14} className="shrink-0"/></a>;
}
export function Field({name,label,children,className=''}) {
  return <div className={'grid min-w-0 gap-1.5 '+className}><label htmlFor={'field-'+name} className="text-[13px] font-semibold text-[#25314a]">{label}</label>{children}</div>;
}
export function TextField({name,label,value,onChange,type='text',...props}) {
  return <Field name={name} label={label}><input id={'field-'+name} className={field} type={type} required value={value??''} onChange={e=>onChange(name,e.target.value)} {...props}/></Field>;
}
export function CheckField({name,label,value,onChange}) {
  return <Field name={name} label={label}><input id={'field-'+name} type="checkbox" className="size-5 accent-[#111a35]" checked={!!value} onChange={e=>onChange(name,e.target.checked)}/></Field>;
}
export function DeleteDialog({record,busy,error,onClose,onDelete}) {
  return <Modal title="Confirm deletion" close={()=>!busy&&onClose()}><div className="grid gap-4 p-6"><p>Delete {record.title||record.name}? The record will be hidden. Its history is retained.</p><div className="flex flex-wrap justify-end gap-2.5"><button type="button" className={secondary} onClick={onClose} disabled={busy}>Cancel</button><button type="button" className="rounded bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-700" disabled={busy} onClick={onDelete}>Delete record</button></div>{error&&<p role="alert" className={errorClass}>{error}</p>}</div></Modal>;
}
export function SaveButtons({busy,onCancel}) {
  return <div className="flex flex-wrap justify-end gap-2.5 border-t border-slate-100 pt-4"><button type="button" className={secondary} onClick={onCancel} disabled={busy}>Cancel</button><button type="submit" className={primary} disabled={busy}>{busy?'Saving…':'Save changes'}</button></div>;
}

export function RecordView({title,record,fields,onClose}){return <Modal title={title} close={onClose}><dl className="grid gap-4 p-6 sm:grid-cols-2">{fields.map(([key,label,format])=><div key={key} className="min-w-0"><dt className="text-xs font-medium text-slate-500">{label}</dt><dd className="mt-1 whitespace-pre-wrap break-words">{format?format(record[key]):String(record[key]??'—')}</dd></div>)}</dl><div className="flex justify-end border-t border-slate-100 p-4"><button type="button" className={secondary} onClick={onClose}>Close</button></div></Modal>}
