import type { ReactNode } from 'react';
import { AppShell } from '../components/composite';
import { Button, Card, EmptyState } from '../components/core';
import { useNavigate } from 'react-router-dom';
import './pages.css';

/**
 * Not found (Figma: State · Student · Not found, Course page · Not found, 404 · Page not found).
 * Replaces the silent redirect for an unknown student, course or route.
 */
export function NotFound({ title, description, backTo, backLabel, brand, breadcrumb, children }: {
  title: string;
  description: string;
  backTo: string;
  backLabel: string;
  brand?: boolean;
  breadcrumb?: { label: string; to?: string }[];
  children?: ReactNode;
}) {
  const navigate = useNavigate();
  return (
    <AppShell title="Not found" showTitle={false} breadcrumb={breadcrumb}>
      <Card>
        <EmptyState
          illustration="empty"
          title={title}
          description={description}
          action={<Button appearance={brand ? 'filled' : 'outlined'} intent={brand ? 'brand' : 'neutral'} onClick={() => navigate(backTo)}>{backLabel}</Button>}
        />
        {children}
      </Card>
    </AppShell>
  );
}

export default function PageNotFound() {
  return <NotFound title="This page doesn’t exist" description="Check the link, or go back to your dashboard." backTo="/" backLabel="Go to dashboard" brand />;
}
