import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface Props { url: string; className?: string; label?: string; onClick?: () => void; children: ReactNode }

// Internal addresses change page without reloading; everything else opens in a new tab.
const SmartLink = ({ url, className, label, onClick, children }: Props) => {
  if (url.startsWith('#') || (url.startsWith('/') && !/\.[a-z0-9]+($|\?)/i.test(url))) {
    return (
      <Link to={url.startsWith('#') ? `/${url}` : url} className={className} aria-label={label} onClick={onClick}>
        {children}
      </Link>
    );
  }
  return (
    <a href={url} className={className} aria-label={label} onClick={onClick} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
};

export default SmartLink;
