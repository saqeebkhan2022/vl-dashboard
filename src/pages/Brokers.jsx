import {useState} from 'react';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import useCrud from '../hooks/useCrud';
import {PageHeading,RowActions,RecordView,LinkCell,TextField,CheckField,DeleteDialog,SaveButtons,errorClass,badge,showDate} from '../components/managementUi';

const config={endpoint:'/brokers/manage',searchKeys:['name','link','active'],statusOf:row=>row.active?'Active':'Inactive',initial:()=>({name:'',link:'',active:true}),fromRow:row=>({...row}),toBody:f=>({name:f.name,link:f.link,active:!!f.active})};
export default function Brokers(){
  const m=useCrud(config),f=m.form,[view,V]=useState(null);
  const columns=[{key:'name',label:'Broker name',width:'26%'}, {key:'link',label:'Referral link',render:r=><LinkCell href={r.link}/>}, {key:'active',label:'Status',width:'14%',render:r=>badge(r.active?'Active':'Inactive',r.active)},{key:'actions',label:'Actions',width:'132px',action:true,render:r=><RowActions row={r} onView={V} onEdit={m.open} onDelete={m.askDelete} busy={m.busy}/>}];
  return <>
    <PageHeading title="Brokers" description="Manage links and availability." singular="broker" onCreate={()=>m.open()} busy={m.busy}/>
    {m.error&&!m.selected&&!m.remove&&<p role="alert" className={errorClass}>{m.error}</p>}
    <DataTable onRowClick={V} load={m.load} refresh={m.revision} filters={['Active','Inactive']} columns={columns}/>
    {view&&<RecordView title="Broker details" record={view} fields={[['name','Broker name'],['link','Referral link'],['active','Status',v=>v?'Active':'Inactive'],['created_by','Created by'],['created_at','Created at',showDate],['updated_by','Last edited by'],['updated_at','Last edited',showDate]]} onClose={()=>V(null)}/>}
    {m.selected&&<Modal title={(m.selected.id?'Edit ':'Create ')+'broker'} close={m.close}><form className="grid gap-4 p-4 sm:p-6" onSubmit={m.save}>
      <TextField name="name" label="Broker name" value={f.name} onChange={m.change} maxLength={180}/>
      <TextField name="link" label="Referral link" type="url" value={f.link} onChange={m.change} maxLength={2048}/>
      <CheckField name="active" label="Enabled" value={f.active} onChange={m.change}/>
      {m.error&&<p role="alert" className={errorClass}>{m.error}</p>}
      <SaveButtons busy={m.busy} onCancel={m.close}/>
    </form></Modal>}
    {m.remove&&<DeleteDialog record={m.remove} busy={m.busy} error={m.error} onClose={m.closeDelete} onDelete={m.deleteRecord}/>}
  </>;
}
