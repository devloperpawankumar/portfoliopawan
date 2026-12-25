import { useEffect, useRef, useState, type ReactNode } from 'react';

// A short fade when content first scrolls into view.
const Reveal = ({ children, className = '' }: { children: ReactNode; className?: string }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    }, { rootMargin: '0px 0px -5% 0px' });
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`transition duration-500 ${visible ? 'opacity-100' : 'translate-y-4 opacity-0'} ${className}`}>
      {children}
    </div>
  );
};

export default Reveal;
