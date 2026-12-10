import { PARTNERS } from '@/content/site-data';

// Түнш брэндийн лого (одоогийн proliance.mn-ийн жагсаалт). Лого нь холбоос бол үйлдвэрлэгчийн сайт руу.
export function PartnerLogos() {
  return (
    <ul className="logos">
      {PARTNERS.map((p) => (
        <li key={p.name}>
          {p.href ? (
            <a href={p.href} target="_blank" rel="noopener noreferrer" aria-label={p.name}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.logo} alt={p.name} loading="lazy" />
            </a>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.logo} alt={p.name} loading="lazy" />
          )}
        </li>
      ))}
    </ul>
  );
}
