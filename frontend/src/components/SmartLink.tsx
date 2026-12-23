import type { ReactNode } from 'react';

interface Props { url: string; className?: string; label?: string; children: ReactNode }

// "#section" links stay on the page; everything else opens in a new tab.
const SmartLink = ({ url, className, label, children }: Props) => (
  <a
    href={url}
    className={className}
    aria-label={label}
    {...(url.startsWith('#') ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
  >
    {children}
  </a>
);

export default SmartLink;
