'use client';

import { useEffect, useRef, useState } from 'react';

export default function Reveal({ as: Element = 'div', children, className = '', ...props }) {
  const elementRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = elementRef.current;
    if (!element || !('IntersectionObserver' in window)) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return <Element ref={elementRef} className={`reveal-on-scroll${visible ? ' is-visible' : ''} ${className}`} {...props}>{children}</Element>;
}
