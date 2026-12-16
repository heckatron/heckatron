"use client";

import { useEffect, useRef, useState, useTransition, type PointerEvent } from "react";
import { todoStatuses, todoTitleLimit, type TodoStatus, type TripTodo } from "@/lib/trip-todos";

const labels = { todo: "To do", doing: "Doing", done: "Done" };
const colors = { todo: "bg-muted", doing: "bg-chrome", done: "bg-brand" };
const field = "mt-1 block w-full rounded-lg border border-border-2 bg-surface-2 px-3 py-2 text-text";
type Props = { todos: TripTodo[]; members: {id:number; name:string}[]; headingId:string; saveAction:(id:number, data:FormData)=>Promise<void> };
type Gesture = { task: TripTodo; pointer: number; startX:number; startY:number; x:number; y:number; active:boolean };

export function TodoBoard({ todos, members, headingId, saveAction }: Props) {
  const board = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const [drag, setDrag] = useState<{task:TripTodo; x:number; y:number; lane:TodoStatus|null} | null>(null);
  const [editing, setEditing] = useState<TripTodo | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  function hit(x:number,y:number) {
    const lane = document.elementFromPoint(x,y)?.closest<HTMLElement>('[data-lane]');
    return lane && board.current?.contains(lane) ? lane.dataset.lane as TodoStatus : null;
  }
  function cancelDrag() { gesture.current=null; setDrag(null); }
  const dragging = !!drag;
  useEffect(() => {
    if (!dragging) return;
    let frame = 0;
    const tick = () => {
      const g = gesture.current;
      if (!g?.active) return;
      const speed = g.y < 60 ? -10 : g.y > window.innerHeight-60 ? 10 : 0;
      if (speed) { window.scrollBy(0,speed); setDrag({task:g.task,x:g.x,y:g.y,lane:hit(g.x,g.y)}); }
      frame=requestAnimationFrame(tick);
    };
    const escape=(e:KeyboardEvent)=>{if(e.key==='Escape') cancelDrag();};
    frame=requestAnimationFrame(tick); window.addEventListener('keydown',escape);
    return ()=>{ cancelAnimationFrame(frame); window.removeEventListener('keydown',escape); };
  },[dragging]);
  useEffect(()=>{ if(editing) dialog.current?.showModal(); },[editing]);

  function persist(task:TripTodo, data:FormData, fromEditor=false) {
    setError(''); setMessage('Saving…');
    start(async()=>{
      try {
        await saveAction(task.id,data);
        setMessage(fromEditor ? 'Task saved.' : `Moved ${task.title} to ${labels[data.get('status') as TodoStatus]}.`);
        if(fromEditor) dialog.current?.close();
      } catch { setMessage(''); setError('Could not save the task. Please try again.'); }
    });
  }
  function down(e:PointerEvent<HTMLElement>,task:TripTodo) {
    if (pending || !e.isPrimary || e.button!==0 || (e.target as Element).closest('button')) return;
    if(e.pointerType!=='mouse' && !(e.target as Element).closest('[data-grip]')) return;
    gesture.current={task,pointer:e.pointerId,startX:e.clientX,startY:e.clientY,x:e.clientX,y:e.clientY,active:false};
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e:PointerEvent) {
    const g=gesture.current; if(!g || g.pointer!==e.pointerId) return;
    g.x=e.clientX; g.y=e.clientY;
    if(!g.active && Math.hypot(g.x-g.startX,g.y-g.startY)<5) return;
    g.active=true; setDrag({task:g.task,x:g.x,y:g.y,lane:hit(g.x,g.y)});
  }
  function up(e:PointerEvent) {
    const g=gesture.current; if(!g || g.pointer!==e.pointerId) return;
    const lane=g.active && hit(e.clientX,e.clientY); cancelDrag();
    if(lane && lane!==g.task.status) {const data=new FormData(); data.set('status',lane); persist(g.task,data);}
  }
  return <>
    <p className="text-sm text-muted">Drag cards between columns to change status. On touchscreens, drag the grip or choose Edit task.</p>
    <div ref={board} aria-busy={pending} className="grid grid-cols-1 gap-3 md:grid-cols-3">
      {todoStatuses.map(status=>{
        const cards=todos.filter(t=>t.status===status), laneId=`${headingId}-${status}`;
        return <section key={status} aria-labelledby={laneId} data-lane={status} className={`min-w-0 rounded-xl border p-3 ${drag?.lane===status ? 'border-brand bg-brand-dim' : 'border-border bg-surface'}`}>
          <header className="mb-3 flex items-center gap-2"><span aria-hidden="true" className={`size-2 rounded-full ${colors[status]}`} /><h3 id={laneId} className="font-semibold">{labels[status]}</h3><span className="ml-auto rounded-full bg-surface-3 px-2 text-sm text-muted">{cards.length}<span className="sr-only"> tasks</span></span></header>
          {!cards.length && <p className="rounded-lg border border-dashed border-border-2 p-3 text-sm text-muted">No tasks yet.</p>}
          <ul className="space-y-3">{cards.map(task=><li key={task.id} onPointerDown={e=>down(e,task)} onPointerMove={move} onPointerUp={up} onPointerCancel={cancelDrag} onLostPointerCapture={cancelDrag} className={`cursor-grab select-none rounded-lg border border-border-2 bg-surface-2 p-3 ${drag?.task.id===task.id?'opacity-50':''}`}>
            <div className="flex items-start justify-between gap-2"><h4 className="wrap-anywhere font-semibold">{task.title}</h4><span data-grip aria-hidden="true" className="-mr-2 -mt-2 grid size-10 shrink-0 touch-none place-items-center text-muted">⠿</span></div>
            <p className="mb-3 wrap-anywhere text-sm text-muted">{members.find(m=>m.id===task.assigneeId)?.name ?? 'Unassigned'}</p>
            <button id={`${headingId}-edit-${task.id}`} type="button" disabled={pending} aria-haspopup="dialog" onClick={()=>{setError('');setEditing(task);}} className="text-sm font-medium text-brand-light">Edit task<span className="sr-only">: {task.title}</span></button>
          </li>)}</ul>
        </section>;
      })}
    </div>
    {drag && <div aria-hidden="true" className="pointer-events-none fixed z-50 max-w-56 truncate rounded-lg border border-brand bg-surface px-3 py-2 text-sm shadow-lg" style={{left:Math.min(drag.x+12,window.innerWidth-160),top:drag.y+10}}>{drag.task.title}</div>}
    <p role="status" className="text-sm text-muted empty:hidden">{message}</p>
    {!editing && error && <p role="alert" className="text-chrome">{error}</p>}
    <dialog ref={dialog} aria-labelledby={`${headingId}-editor`} onCancel={e=>{if(pending)e.preventDefault();}} onClose={()=>{const id=editing?.id;setEditing(null);if(id) document.getElementById(`${headingId}-edit-${id}`)?.focus();}} className="fixed inset-y-0 left-auto right-0 m-0 ml-auto h-dvh max-h-dvh w-full max-w-sm border-l border-border bg-surface p-6 text-text shadow-xl backdrop:bg-black/60">
      {editing && <form key={editing.id} onSubmit={e=>{e.preventDefault();persist(editing,new FormData(e.currentTarget),true);}} className="grid gap-5">
        <h3 id={`${headingId}-editor`} className="section-title">Edit task</h3>
        <label>Task title<input autoFocus name="title" required maxLength={todoTitleLimit} className={field} defaultValue={editing.title} /></label>
        <label>Status<select name="status" className={field} defaultValue={editing.status}>{todoStatuses.map(s=><option key={s} value={s}>{labels[s]}</option>)}</select></label>
        <label>Assigned to<select name="assigneeId" className={field} defaultValue={editing.assigneeId ?? ''}><option value="">Unassigned</option>{members.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select></label>
        {error && <p role="alert" className="text-chrome">{error}</p>}
        <div className="flex gap-3"><button disabled={pending} className="rounded-lg bg-brand px-4 py-2 font-semibold">{pending?'Saving…':'Save changes'}</button><button type="button" disabled={pending} onClick={()=>dialog.current?.close()} className="rounded-lg border border-border-2 px-4 py-2">Cancel</button></div>
      </form>}
    </dialog>
  </>;
}
