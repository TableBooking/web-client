import { useEffect, useId, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { ArrowLeftRight } from 'lucide-react';

export function TableScroll({ label, children }: { label: string; children: ReactNode }) {
  const container = useRef<HTMLDivElement>(null);
  const hintId = useId();
  const [overflows, setOverflows] = useState(false);

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    const observer = new ResizeObserver(() => setOverflows(element.scrollWidth > element.clientWidth + 1));
    observer.observe(element);
    if (element.firstElementChild) observer.observe(element.firstElementChild);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      {overflows && <p id={hintId} className="app-table-hint"><ArrowLeftRight size={16} aria-hidden="true" />Scroll horizontally to view all columns</p>}
      <div ref={container} className="app-table-scroll" role="region" aria-label={label}
        aria-describedby={overflows ? hintId : undefined} tabIndex={overflows ? 0 : undefined}>
        {children}
      </div>
    </>
  );
}
