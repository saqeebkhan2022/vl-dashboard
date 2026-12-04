export default function Stats({label,value,detail,Icon,onClick}){
 const Tag=onClick?'button':'article';
 return <Tag {...(onClick?{type:'button',onClick}: {})} className="flex w-full min-w-0 items-center justify-between gap-3 rounded-lg border border-[#e1e6ef] bg-white p-4 text-left shadow-none transition-colors hover:border-slate-300"><div className="min-w-0"><p className="text-xs font-medium text-[#69768c]">{label}</p><strong className="mt-1 block text-3xl font-bold tabular-nums text-[#111a35]">{value??'—'}</strong>{detail&&<p className="mt-1 text-xs text-slate-500">{detail}</p>}</div><span className="grid h-11 w-11 shrink-0 place-items-center rounded-md bg-[#111a35] text-white"><Icon size={21}/></span></Tag>
}
