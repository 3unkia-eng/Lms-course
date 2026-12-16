import { useEffect, useMemo, useRef, useState } from 'react';
import { MessageSquare, Send } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, Search } from '../components/icons';
import { AppShell } from '../components/composite';
import { Avatar, photoFor, Button, EmptyState, IconButton, Input, Tabs } from '../components/core';
import { CONVERSATIONS, STUDENTS, type Conversation } from '../data/mock';
import { useToast } from '../app/toast';
import './pages.css';
import './pages-extra.css';
import { DemoRegion } from '../features/demo/DemoRegion';
import { useDemoControl, failOption } from '../data/demo';

/**
 * Messages: conversation list (search, unread count) + thread (bubbles, composer). Sending adds the message
 * locally. `?to=<student id>` opens (or starts) the conversation with that student.
 * Below 1024 the list and the thread show one at a time.
 */
export default function Messages() {
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const [convos, setConvos] = useState<Conversation[]>(CONVERSATIONS);
  const [activeId, setActiveId] = useState<string | null>(() => (typeof window !== 'undefined' && window.innerWidth >= 1024 ? CONVERSATIONS.find((c) => !c.group)?.id ?? null : null));
  const [filter, setFilter] = useState<'all' | 'unread' | 'groups'>('all');
  const [q, setQ] = useState('');
  const [draft, setDraft] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  // Open the conversation from ?to=
  useEffect(() => {
    const to = params.get('to');
    if (!to) return;
    const student = STUDENTS.find((s) => s.id === to);
    if (!student) return;
    setConvos((l) => {
      if (l.some((c) => c.name === student.name)) return l;
      return [{ id: `c-${student.id}`, name: student.name, course: student.course, unread: 0, messages: [] }, ...l];
    });
    const existing = CONVERSATIONS.find((c) => c.name === student.name);
    setActiveId(existing ? existing.id : `c-${student.id}`);
    setParams({}, { replace: true });
  }, [params, setParams]);

  const active = convos.find((c) => c.id === activeId) ?? null;
  useEffect(() => {
    if (active?.unread) setConvos((l) => l.map((c) => (c.id === active.id ? { ...c, unread: 0 } : c)));
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [active?.id, active?.messages.length]);

  const direct = convos.filter((c) => !c.group);
  const groups = convos.filter((c) => c.group);
  const unread = convos.reduce((s, c) => s + c.unread, 0);
  const pool = filter === 'groups' ? groups : filter === 'unread' ? convos.filter((c) => c.unread > 0) : direct;
  const list = useMemo(() => pool.filter((c) => !q || `${c.name} ${c.course}`.toLowerCase().includes(q.toLowerCase())), [pool, q]);

  const sendResult = useDemoControl({ id: 'messages.send', group: 'Messages', label: 'Sending a message', target: '.thread__composer', options: failOption('Fails (error toast)') }, !!active);
  const send = () => {
    const text = draft.trim();
    if (!text || !active) return;
    if (sendResult === 'fails') { toast.show({ tone: 'error', message: 'Message not sent. Check your connection and try again.' }); return; }
    setConvos((l) => l.map((c) => (c.id === active.id ? { ...c, messages: [...c.messages, { id: `m${Date.now()}`, from: 'me', text, time: 'Now' }] } : c)));
    setDraft('');
    toast.show({ tone: 'success', message: `Message sent to ${active.name}.` });
  };

  return (
    <AppShell title="Messages">
      <DemoRegion id="messages.inbox" skeletonKind="messages" group="Messages" label="Conversations" emptyTitle="No conversations yet" emptyDescription="When a student writes to you, the conversation shows up here." errorTitle="We couldn’t load your messages">
      <div className={active ? 'inbox inbox--thread-open' : 'inbox'}>
        <aside className="inbox__list" aria-label="Conversations">
          <div className="inbox__search">
            <Input label="Search conversations" hideLabel type="search" value={q} onChange={setQ} placeholder="Search conversations" leadingIcon={<Search />} />
          </div>
          <div className="inbox__panel">
          <Tabs<'all' | 'unread' | 'groups'>
            label="Conversation filter"
            appearance="segmented"
            value={filter}
            onChange={setFilter}
            items={[{ value: 'all', label: `All (${direct.length})` }, { value: 'unread', label: `Unread (${unread})` }, { value: 'groups', label: `Groups (${groups.length})` }]}
          />
          <ul className="inbox__items">
            {list.map((c) => {
              const last = c.messages[c.messages.length - 1];
              return (
                <li key={c.id}>
                  <button type="button" className={c.unread ? 'inbox__item inbox__item--unread' : 'inbox__item'} aria-current={c.id === activeId} onClick={() => setActiveId(c.id)}>
                    <Avatar name={c.name} size="sm" src={photoFor(c.name)} />
                    <span className="inbox__item-text">
                      <span className="inbox__item-top"><span className="inbox__name">{c.name}</span><span className="inbox__time">{last?.time ?? 'New'}</span></span>
                      <span className="inbox__preview">{last ? `${last.from === 'me' ? 'You: ' : ''}${last.text}` : c.course}</span>
                    </span>
                    {c.unread > 0 && <span className="inbox__count" aria-label={`${c.unread} unread`}>{c.unread}</span>}
                  </button>
                </li>
              );
            })}
            {list.length === 0 && <li className="inbox__preview inbox__empty">{q ? `No conversations match “${q}”.` : 'Nothing here yet.'}</li>}
          </ul>
          </div>
        </aside>

        <section className="thread" aria-label={active ? `Conversation with ${active.name}` : 'Conversation'}>
          {active ? (
            <>
              <header className="thread__header">
                <IconButton className="thread__back" appearance="ghost" label="Back to conversations" icon={<ChevronLeft />} onClick={() => setActiveId(null)} />
                <Avatar name={active.name} src={photoFor(active.name)} />
                <span className="person__text">
                  <span className="inbox__name">{active.name}</span>
                  <span className="person__meta">{active.course}</span>
                </span>
              </header>
              <div className="thread__messages" aria-live="polite">
                {active.messages.length === 0 && <p className="person__meta">Start the conversation with {active.name}.</p>}
                {active.messages.map((m) => (
                  <div key={m.id} className={`bubble bubble--${m.from}`}>
                    <span className="bubble__text">
                      {m.text}
                      <span className="bubble__time">{m.time}</span>
                    </span>
                  </div>
                ))}
                <div ref={endRef} />
              </div>
              <form className="thread__composer" onSubmit={(e) => { e.preventDefault(); send(); }}>
                <Input label="Message" hideLabel value={draft} onChange={setDraft} placeholder={`Write to ${active.name}…`} />
                <Button type="submit" leadingIcon={<Send />} disabled={!draft.trim()}>Send</Button>
              </form>
            </>
          ) : (
            <EmptyState icon={<MessageSquare />} title="Select a conversation" description="Pick a student on the left to read and reply." />
          )}
        </section>
      </div>
      </DemoRegion>
    </AppShell>
  );
}
