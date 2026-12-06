import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Home } from '../../icons';
import './Breadcrumb.css';

/**
 * Breadcrumb (Core · Figma 1070:11212, items 812:6293). First item carries the Home leading icon,
 * the last item is the current page (Breadcrumb/current/foreground, not a link).
 * Max depth 3 in Figma (Home + 2).
 */
export interface Crumb {
  label: string;
  to?: string;
}

export function Breadcrumb({ items, onNavigate }: { items: Crumb[]; onNavigate?: (to: string) => boolean | void }) {
  return (
    <nav className="lms-breadcrumb" aria-label="Breadcrumb">
      <ol className="lms-breadcrumb__list">
        {items.map((c, i) => {
          const last = i === items.length - 1;
          const content = (
            <>
              {i === 0 && <Home className="lms-breadcrumb__icon" aria-hidden />}
              <span className="lms-breadcrumb__label">{c.label}</span>
            </>
          );
          return (
            <Fragment key={`${c.label}-${i}`}>
              {i > 0 && <ChevronRight className="lms-breadcrumb__separator" aria-hidden />}
              <li className="lms-breadcrumb__item">
                {last || !c.to ? (
                  <span className={last ? 'lms-breadcrumb__current' : 'lms-breadcrumb__link'} aria-current={last ? 'page' : undefined}>{content}</span>
                ) : (
                  <Link
                    to={c.to}
                    className="lms-breadcrumb__link"
                    onClick={(e) => {
                      if (onNavigate && onNavigate(c.to!) === false) e.preventDefault();
                    }}
                  >
                    {content}
                  </Link>
                )}
              </li>
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
