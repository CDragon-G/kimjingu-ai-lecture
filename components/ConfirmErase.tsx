'use client';
import {useId, useRef} from 'react';

export default function ConfirmErase({label,description,busy,onApprove}:{
  label:string; description:string; busy:boolean; onApprove:()=>Promise<void>;
}){
  const dialog=useRef<HTMLDialogElement>(null);
  const title=useId(), detail=useId();
  return <>
    <button type="button" className="btn danger" disabled={busy} onClick={()=>{
      dialog.current?.showModal();
      dialog.current?.querySelector('button')?.focus();
    }}>{label}</button>
    <dialog ref={dialog} className="learn-confirm" aria-labelledby={title} aria-describedby={detail}>
      <div className="stack">
        <h2 className="section-title" id={title}>{label}</h2>
        <p id={detail}>{description}</p>
        <div className="learn-tabs">
          <button type="button" className="btn" onClick={()=>dialog.current?.close()}>취소</button>
          <button type="button" className="btn danger" disabled={busy} onClick={()=>{
            dialog.current?.close();
            void onApprove();
          }}>기록 지우기</button>
        </div>
      </div>
    </dialog>
  </>;
}
