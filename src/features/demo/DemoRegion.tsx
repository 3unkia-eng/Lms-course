import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AlertCircle, Inbox } from 'lucide-react';
import { Button, Card, EmptyState, Skeleton } from '../../components/core';
import { useDemoActions, useDemoControl, type DemoOption } from '../../data/demo';
import { usePrototype } from '../../data/prototype';

export type RegionState = 'loading' | 'empty' | 'error';

/**
 * Wraps a section that loads data. In the Demo panel it gets a "Normal / Loading / Empty / Error" control
 * (only while it is on screen). `designed` lists the states that already exist in Figma; the others use a
 * generic fallback built from existing core components and are marked "no Figma design yet" in the panel.
 *
 *   <DemoRegion id="students.table" group="Students" label="Students table" designed={['empty']} empty={…}>
 */
export interface DemoRegionProps {
  id: string;
  group: string;
  label: string;
  /** States Figma already has for this section. Default: none */
  designed?: RegionState[];
  /** States this section can show. Default: all three */
  states?: RegionState[];
  /** The designed empty state; a generic one is used when missing */
  empty?: ReactNode;
  emptyTitle?: string;
  /** What "loading" looks like; a generic skeleton card is used when missing */
  skeleton?: ReactNode;
  children: ReactNode;
}

const NAMES: Record<RegionState, string> = { loading: 'Loading', empty: 'Empty', error: 'Error' };

function GenericSkeleton({ label }: { label: string }) {
  const h = (n: number) => `calc(var(--spacing-1) * ${n})`;
  return (
    <Card aria-busy="true" aria-label={`Loading ${label}`}>
      <div className="stack">
        <Skeleton width="30%" />
        <Skeleton width="55%" />
        <Skeleton shape="block" height={h(32)} />
      </div>
    </Card>
  );
}

export function DemoRegion({ id, group, label, designed = [], states = ['loading', 'empty', 'error'], empty, emptyTitle, skeleton, children }: DemoRegionProps) {
  const { settings } = usePrototype();
  const { setValue } = useDemoActions();
  const options: DemoOption[] = [{ value: 'normal', label: 'Normal' }];
  for (const s of states) {
    const gap = !designed.includes(s);
    if (s === 'error') {
      options.push({ value: 'error', label: 'Error (Retry keeps failing)', gap }, { value: 'error-once', label: 'Error (Retry works)', gap });
    } else options.push({ value: s, label: NAMES[s], gap });
  }
  const value = useDemoControl({ id, group, label, options });

  // Retry: a short loading beat, then it works (error-once) or fails again (error).
  const [retrying, setRetrying] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const retry = () => {
    setRetrying(true);
    timer.current = window.setTimeout(() => {
      setRetrying(false);
      if (value === 'error-once') setValue(id, 'normal');
    }, Math.max(settings.latency, 300));
  };

  let content: ReactNode = children;
  if (value === 'loading' || retrying) content = skeleton ?? <GenericSkeleton label={label} />;
  else if (value === 'empty') {
    content = empty ?? (
      <Card>
        <EmptyState icon={<Inbox />} title={emptyTitle ?? `No ${label.toLowerCase()} yet`} description="Once there is data it will show up here." />
      </Card>
    );
  } else if (value === 'error' || value === 'error-once') {
    content = (
      <Card>
        <EmptyState
          tone="error"
          icon={<AlertCircle />}
          title="We couldn’t load this section"
          description="Something went wrong on our side. Your data is safe. Try again in a moment."
          action={<Button appearance="outlined" intent="neutral" onClick={retry}>Retry</Button>}
        />
      </Card>
    );
  }
  return <div className="demo-region" data-demo-region={id}>{content}</div>;
}
