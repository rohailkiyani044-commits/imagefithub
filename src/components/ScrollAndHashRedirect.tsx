import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { trailingSlashPath } from '../data/seoConfig';

export function ScrollAndHashRedirect() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (window.location.hash.startsWith('#/')) {
        const cleanPath = trailingSlashPath(window.location.hash.slice(1));
        navigate(cleanPath, { replace: true });
        return;
      }
      window.scrollTo(0, 0);
    }
  }, [pathname, navigate]);

  return null;
}
