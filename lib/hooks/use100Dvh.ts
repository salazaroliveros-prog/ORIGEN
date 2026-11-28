/**
 * Hook personalizado para manejar 100dvh vs 100vh en iOS.
 * 
 * En iOS, 100vh puede ser inconsistente debido a las barras de navegación dinámicas.
 * Este hook provee el valor de 1vh basado en el height del viewport.
 * Los safe-area-insets se manejan mediante CSS `env()` en el root :root.
 * 
 * Usage:
 *   const vh = use100Dvh() // Returns 1vh value in pixels
 *   const height = `calc(100dvh - 80px)` // Use with CSS
 */
import { useEffect, useState } from 'react';

/**
 * Obtiene el valor de 1vh en píxeles considerando el height del viewport.
 * En SSR retorna 100 por convención.
 */
const use100DvhValue = (): number => {
  if (typeof window === 'undefined') return 100;
  return window.innerHeight / 100;
};

/**
 * Hook que retorna el valor de 1vh en píxeles, reactivo a cambios de tamaño.
 */
export function use100Dvh(): number {
  const [vh, setVh] = useState<number>(use100DvhValue());

  useEffect(() => {
    const handleResize = () => {
      setVh(use100DvhValue());
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  return vh;
}