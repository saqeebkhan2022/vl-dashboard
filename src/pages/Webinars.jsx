import {useState} from 'react';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import useCrud from '../hooks/useCrud';
import {PageHeading,RowActions,RecordView,LinkCell,TextField,CheckField,DeleteDialog,SaveButtons,errorClass,badge,showDate} from '../components/managementUi';

const config={endpoint:'/webinars/manage',searchKeys:['title','scheduled_at','link','active'],dateKey:'scheduled_at',statusOf:row=>row.active?'Active':'Inactive',initial:()=>({title:'',link:'',scheduled_at:'',active:true}),fromRow:row=>({...row,scheduled_at:row.scheduled_at?new Date(new Date(row.scheduled_at).getTime()+4*3600000).toISOString().slice(0,16):''}),toBody:f=>({title:f.title,link:f.link,scheduled_at:new Date(f.scheduled_at+'+04:00').toISOString(),active:!!f.active})};
export default function Webinars(){
  const m=useCrud(config),f=m.form,[view,V]=useState(null);
  const columns=[{key:'title',label:'Title',width:'30%'}, {key:'scheduled_at',label:'Scheduled',width:'23%',render:r=>showDate(r.scheduled_at)}, {key:'link',label:'Join link',render:r=><LinkCell href={r.link}>Join webinar</LinkCell>}, {key:'active',label:'Status',width:'12%',render:r=>badge(r.active?'Active':'Inactive',r.active)},{key:'actions',label:'Actions',width:'132px',action:true,render:r=><RowActions row={r} onView={V} onEdit={m.open} onDelete={m.askDelete} busy={m.busy}/>}];
  return <>
    <PageHeading title="Webinars" description="Manage links and availability." singular="webinar" onCreate={()=>m.open()} busy={m.busy}/>
    {m.error&&!m.selected&&!m.remove&&<p role="alert" className={errorClass}>{m.error}</p>}
    <DataTable dateRange dateLabel="Scheduled" onRowClick={V} load={m.load} refresh={m.revision} filters={['Active','Inactive']} columns={columns}/>
    {view&&<RecordView title="Webinar details" record={view} fields={[['title','Webinar title'],['link','Meeting link'],['scheduled_at','Scheduled (Dubai)',showDate],['active','Status',v=>v?'Active':'Inactive'],['created_by','Created by'],['created_at','Created at',showDate],['updated_by','Last edited by'],['updated_at','Last edited',showDate]]} onClose={()=>V(null)}/>}
    {m.selected&&<Modal title={(m.selected.id?'Edit ':'Create ')+'webinar'} close={m.close}><form className="grid gap-4 p-4 sm:p-6" onSubmit={m.save}>
      <TextField name="title" label="Webinar title" value={f.title} onChange={m.change} maxLength={180}/>
      <TextField name="link" label="Meeting link" type="url" value={f.link} onChange={m.change} maxLength={2048}/>
      <TextField name="scheduled_at" label="Scheduled (Dubai time)" type="datetime-local" value={f.scheduled_at} onChange={m.change}/>
      <CheckField name="active" label="Enabled" value={f.active} onChange={m.change}/>
      {m.error&&<p role="alert" className={errorClass}>{m.error}</p>}
      <SaveButtons busy={m.busy} onCancel={m.close}/>
    </form></Modal>}
    {m.remove&&<DeleteDialog record={m.remove} busy={m.busy} error={m.error} onClose={m.closeDelete} onDelete={m.deleteRecord}/>}
  </>;
}
