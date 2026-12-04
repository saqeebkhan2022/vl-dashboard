import {useCallback,useState} from 'react';
import {api} from '../api';
import {dubaiDate} from '../components/managementUi';

// Common request state only; each page owns its fields, columns and payload.
export default function useCrud({endpoint,searchKeys,dateKey,statusOf,initial,fromRow,toBody,detail=false}) {
  const [selected,S]=useState(null),[form,F]=useState({}),[revision,R]=useState(0),[error,E]=useState(''),[busy,B]=useState(false),[remove,D]=useState(null),[loadingRecord,LR]=useState(false);
  const load=useCallback(async({search='',status='',page=1,limit=20,dateFrom='',dateTo=''})=>{
    let rows=await api(endpoint);const term=search.toLowerCase().trim();
    rows=rows.filter(row=>{const matches=searchKeys.some(k=>String(row[k]??'').toLowerCase().includes(term));const date=dateKey?dubaiDate(row[dateKey]):'';return matches&&(!status||status===statusOf(row))&&(!dateFrom||date&&date>=dateFrom)&&(!dateTo||date&&date<=dateTo);});
    return {rows:rows.slice((page-1)*limit,page*limit),total:rows.length};
  },[endpoint,searchKeys,dateKey,statusOf]);
  async function open(row){
    E('');
    if(row&&detail){LR(true);try{row=await api(`${endpoint}/${row.id}`);}catch(e){E(e.message);return;}finally{LR(false);}}
    S(row||{});F(row?fromRow(row):initial());
  }
  function change(key,value){F(x=>({...x,[key]:value}));}
  async function save(e){e.preventDefault();const publish=e.nativeEvent?.submitter?.value==='publish';B(true);E('');try{const editing=selected?.id!=null;const body=toBody(form,publish);await api(editing?`${endpoint}/${encodeURIComponent(selected.id)}`:endpoint,{method:editing?'PUT':'POST',body:JSON.stringify(body)});S(null);R(x=>x+1);}catch(e){E(e.message);}finally{B(false);}}
  async function deleteRecord(){B(true);E('');try{await api(`${endpoint}/${encodeURIComponent(remove.id)}`,{method:'DELETE'});D(null);R(x=>x+1);}catch(e){E(e.message);}finally{B(false);}}
  return {selected,form,setForm:F,change,revision,error,setError:E,busy,remove,loadingRecord,load,open,save,deleteRecord,askDelete:row=>{E('');D(row);},close:()=>{if(!busy){S(null);E('');}},closeDelete:()=>{if(!busy){D(null);E('');}}};
}
