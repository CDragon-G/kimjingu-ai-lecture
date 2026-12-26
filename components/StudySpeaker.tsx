'use client';

import { useEffect, useRef, useState } from 'react';
import type { PluginListenerHandle } from '@capacitor/core';
import { isNativeApp } from '@/lib/backend';
import styles from './StudentShell.module.css';

type Output = { active: boolean; pending: boolean; message: string };
type Speaker = {
  status(): Promise<Output>;
  request(): Promise<Output>;
  reset(): Promise<Output>;
  addListener(event: 'state', callback: (output: Output) => void): Promise<PluginListenerHandle>;
};

let registered: Speaker | undefined;

export default function StudySpeaker() {
  const plugin = useRef<Speaker | null>(null);
  const [output, setOutput] = useState<Output | null>(null);
  const [notice, setNotice] = useState('');
  useEffect(() => {
    if (!isNativeApp()) return;
    let mounted = true;
    let listener: PluginListenerHandle | undefined;
    const release = () => { void plugin.current?.reset().catch(() => {}); };
    const visibility = () => {
      if (document.hidden) release();
      else void plugin.current?.status().then(value => { if (mounted) setOutput(value); }).catch(release);
    };
    void (async () => {
      const { Capacitor, registerPlugin } = await import('@capacitor/core');
      if (!mounted || Capacitor.getPlatform() !== 'android' || !Capacitor.isPluginAvailable('StudySpeaker')) return;
      const speaker = registered ??= registerPlugin<Speaker>('StudySpeaker');
      plugin.current = speaker;
      listener = await speaker.addListener('state', value => {
        if (mounted) { setOutput(value); setNotice(value.message); }
      });
      if (!mounted) { void listener.remove(); return; }
      const current = await speaker.status();
      if (mounted) setOutput(current);
    })().catch(() => { if (mounted) { release(); setOutput(null); } });
    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('pagehide', release);
    return () => {
      mounted = false;
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('pagehide', release);
      void listener?.remove();
      release();
      plugin.current = null;
    };
  }, []);

  useEffect(() => {
    if (!notice) return;
    const id = window.setTimeout(() => setNotice(''), 6000);
    return () => window.clearTimeout(id);
  }, [notice]);

  if (!output) return null;
  const { active, pending } = output;
  const toggle = async () => {
    const speaker = plugin.current;
    if (!speaker) return;
    setNotice('');
    try {
      if (active || pending) setOutput(await speaker.reset());
      else await speaker.request(); // Android asks for confirmation before changing output.
    } catch {
      setNotice('소리 출력을 확인하지 못했어요. 앱을 나갔다가 다시 열어 주세요.');
    }
  };

  return <>
    <button type="button" className={styles.speaker} data-on={active || pending}
      aria-label={active ? '스피커로 듣는 중, 기본 출력으로 돌아가기' : pending ? '스피커 전환 취소' : 'TalkBack 스피커로 듣기'}
      onClick={toggle}>
      <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M11 4 5 9H2v6h3l6 5zM15 8a6 6 0 0 1 0 8"/>
        {active && <path d="M18 4a11 11 0 0 1 0 16"/>}
      </svg>
      <span>{active ? '기본 출력으로' : pending ? '전환 취소' : '스피커로 듣기'}</span>
    </button>
    <span role="status" aria-live="polite" aria-atomic="true" className={styles.speakerStatus}>{notice}</span>
  </>;
}
