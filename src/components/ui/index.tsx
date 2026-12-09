// Нийтлэг UI бүрэлдэхүүн. Вэбсайт ба портал хоёулаа эндээс авна (нэг загвар). Загвар: globals.css-ийн --token-ууд.
import Link from 'next/link';
import type { ReactNode } from 'react';

export function Container({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`container ${className}`.trim()}>{children}</div>;
}

export function Section({ title, lead, children, tone = 'default' }: { title?: string; lead?: string; children?: ReactNode; tone?: 'default' | 'soft' | 'brand' }) {
  return (
    <section className={`section section--${tone}`}>
      <Container>
        {title && <h2 className="section__title">{title}</h2>}
        {lead && <p className="section__lead">{lead}</p>}
        {children}
      </Container>
    </section>
  );
}

export function ButtonLink({ href, children, variant = 'primary' }: { href: string; children: ReactNode; variant?: 'primary' | 'secondary' | 'ghost' }) {
  return <Link href={href} className={`btn btn--${variant}`}>{children}</Link>;
}

export function Card({ title, children, href }: { title: string; children?: ReactNode; href?: string }) {
  const body = (
    <>
      <h3 className="card__title">{title}</h3>
      {children && <div className="card__body">{children}</div>}
    </>
  );
  return href ? <Link href={href} className="card card--link">{body}</Link> : <div className="card">{body}</div>;
}

export function PageHeader({ title, lead }: { title: string; lead?: string }) {
  return (
    <header className="page-header">
      <Container>
        <h1>{title}</h1>
        {lead && <p className="page-header__lead">{lead}</p>}
      </Container>
    </header>
  );
}

/** Агуулга хараахан ороогүй хэсгийн байр (каталог, мэдээ г.м.) */
export function Placeholder({ children }: { children: ReactNode }) {
  return <div className="placeholder" role="note">{children}</div>;
}
