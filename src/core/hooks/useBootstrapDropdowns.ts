import { useEffect } from 'react';

export function useBootstrapDropdowns() {
  useEffect(() => {
    void import('bootstrap/dist/js/bootstrap.bundle.min.js');
  }, []);
}
