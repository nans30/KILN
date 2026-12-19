import { forwardRef, useLayoutEffect, useRef, useState, type ImgHTMLAttributes } from 'react';

export interface LazyImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'loading' | 'decoding'> {
  priority?: 'high' | 'lazy';
  eager?: boolean;
}

/**
 * Cache-safe lazy-loading image wrapper:
 * - Uses native `loading="lazy"` + `decoding="async"` by default (or eager + high fetchPriority for LCP).
 * - Checks `img.complete && img.naturalWidth > 0` synchronously on mount / src change so
 *   already-cached images never get stuck invisible if `onLoad` fired before hydration.
 */
export const LazyImage = forwardRef<HTMLImageElement, LazyImageProps>(function LazyImage(
  { priority = 'lazy', eager = false, className, src, onLoad, onError, ...rest },
  forwardedRef
) {
  const innerRef = useRef<HTMLImageElement | null>(null);
  const isImmediate = priority === 'high' || eager;
  const [loaded, setLoaded] = useState(isImmediate);

  const assignRef = (node: HTMLImageElement | null) => {
    innerRef.current = node;
    if (typeof forwardedRef === 'function') {
      forwardedRef(node);
    } else if (forwardedRef) {
      forwardedRef.current = node;
    }
  };

  useLayoutEffect(() => {
    const node = innerRef.current;
    if (isImmediate) {
      setLoaded(true);
      return;
    }
    if (node && node.complete && node.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src, isImmediate]);

  const combinedClass = [
    'kiln-lazy-img',
    loaded ? 'is-loaded' : 'is-loading',
    className ?? ''
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <img
      ref={assignRef}
      src={src}
      className={combinedClass}
      loading={isImmediate ? 'eager' : 'lazy'}
      decoding={isImmediate ? 'sync' : 'async'}
      fetchPriority={priority === 'high' ? 'high' : undefined}
      onLoad={(e) => {
        setLoaded(true);
        onLoad?.(e);
      }}
      onError={(e) => {
        setLoaded(true);
        onError?.(e);
      }}
      {...rest}
    />
  );
});
