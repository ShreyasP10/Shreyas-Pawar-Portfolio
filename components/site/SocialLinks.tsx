'use client'

import { useI18n } from '@/lib/site/i18n'
import { SOCIALS } from '@/lib/site/socials'
import { SocialIcon } from './Icons'

export default function SocialLinks({ variant = 'pills' }: { variant?: 'pills' | 'icons' }) {
  const { t } = useI18n()
  return (
    <ul className={`socials socials--${variant}`}>
      {SOCIALS.map((s) => (
        <li key={s.id}>
          <a
            className="socials__link"
            data-id={s.id}
            href={s.href}
            target="_blank"
            rel="me noopener noreferrer"
            aria-label={
              variant === 'icons'
                ? t('{name}: {handle}', { name: s.name, handle: s.handle })
                : undefined
            }
            title={variant === 'icons' ? `${s.name} ${s.handle}` : undefined}
          >
            <SocialIcon id={s.id} size={variant === 'icons' ? 15 : 16} />
            {variant === 'pills' && (
              <>
                <span className="socials__name">{s.name}</span>
                <span className="socials__handle">{s.handle}</span>
              </>
            )}
          </a>
        </li>
      ))}
    </ul>
  )
}
