'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAccount } from './AccountProvider';
import { Mascot, StudyIcon } from './StudyArt';
import styles from './ExamChoice.module.css';

export const exams = {
  lecture: { title: '청소년상담사 3급', icon: 'video', activity: 'AI 강의' },
  imyong: { title: '전문상담교사 임용', icon: 'cards', activity: '임용 암기카드' },
} as const;
export type Goal = keyof typeof exams;
const options: Goal[] = ['lecture', 'imyong'];
// The old tab recorded browsing, not a confirmed exam. Never infer a choice from it.
const guest = 'study-exam:v2:guest';
const isGoal = (v: unknown): v is Goal => v === 'lecture' || v === 'imyong';
type Preference = { goal: Goal | null; choose: (value: Goal)=>void; ready: boolean };
export const ExamContext = createContext<Preference>({goal:null, choose:()=>{}, ready:false});
export const useExam = () => useContext(ExamContext);

export function usePreference(): Preference {
  const {ready,session}=useAccount();
  const key=session ? 'study-exam:v2:member:'+session.user.id : guest;
  const [selected,setSelected]=useState<{key:string; goal:Goal|null} | null>(null);

  useEffect(()=>{
    if (!ready) return;
    function read() {
      let value:Goal|null=null;
      try {
        const saved=localStorage.getItem(key);
        if(isGoal(saved))value=saved;
        if(key!==guest){
          // A selection made immediately before signing in belongs to this first session.
          const pending=localStorage.getItem(guest);
          if(!value && isGoal(pending)){
            value=pending;
            localStorage.setItem(key,pending);
          }
          if(pending!==null)localStorage.removeItem(guest);
        }
      } catch { /* The choice still works in memory if storage is disabled. */ }
      setSelected({key,goal:value});
    }
    read();
    const onStorage=(e:StorageEvent)=>{if(e.key===key || e.key===null)read()};
    window.addEventListener('storage',onStorage);
    return ()=>window.removeEventListener('storage',onStorage);
  },[key,ready]);

  function choose(goal:Goal){
    if(!ready || !isGoal(goal))return;
    try {localStorage.setItem(key,goal)} catch {}
    setSelected({key,goal});
  }
  const active=ready && selected?.key===key;
  return {goal:active?selected.goal:null,ready:active,choose};
}

function Options({onPick,active}:{onPick:(goal:Goal)=>void;active?:Goal|null}){
  return <div className={styles.options} role="group" aria-label="준비하는 시험">
    {options.map(key=><button type="button" className={styles.option} data-exam={key} key={key}
        onClick={()=>onPick(key)} aria-current={active===key?'true':undefined}>
      <span className={styles.tile}><StudyIcon name={exams[key].icon} size={46}/></span>
      <span className={styles.text}><strong>{exams[key].title}</strong><span>{exams[key].activity}</span></span>
      {active===key ? <small>현재</small> :
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m9 5 7 7-7 7" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"/></svg>}
    </button>)}
  </div>;
}

export function FirstExam({onPick}:{onPick:(goal:Goal)=>void}){
  return <main className={styles.welcome}>
    <div className={styles.brand}><StudyIcon name="star" size={30}/>계획된 우연</div>
    <div className={styles.body}>
      <div className={styles.art} aria-hidden="true">
        <Mascot className={styles.friend} still/>
        <span className={styles.sparkle}><StudyIcon name="star" size={34}/></span>
      </div>
      <div className={styles.ask}>
        <h1>어떤 시험을 <span>준비하세요?</span></h1>
        <Options onPick={onPick}/>
        <p>나중에 내 계정에서 바꿀 수 있어요.</p>
      </div>
    </div>
  </main>;
}

export function ExamSettings(){
  const {goal,choose,ready}=useExam();
  const [editing,setEditing]=useState(false);
  const router=useRouter();
  if(!ready)return null;
  return <section className="card stack" aria-label="준비하는 시험">
    <div className="row-between wrap">
      <div><span className="small muted">준비하는 시험</span>
        <strong className={styles.selected}>{goal?exams[goal].title:'아직 선택하지 않았어요'}</strong>
      </div>
      <button type="button" className="btn sm ghost" aria-expanded={editing}
        onClick={()=>setEditing(!editing)}>{editing?'취소':goal?'시험 변경':'시험 선택'}</button>
    </div>
    {editing&&<>
      <p className="small muted">시험을 바꿔도 학습 기록과 이용권은 그대로예요.</p>
      <Options active={goal} onPick={next=>{choose(next);setEditing(false);router.replace('/study/')}}/>
    </>}
  </section>;
}
