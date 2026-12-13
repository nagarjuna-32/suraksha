import { useEffect, useState } from 'react';

export const useIsMobile = (breakpoint = 768) => {
  const [mobile, setMobile] = useState(() => window.innerWidth <= breakpoint);

  useEffect(() => {
    const update = () => setMobile(window.innerWidth <= breakpoint);
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [breakpoint]);

  return mobile;
};
