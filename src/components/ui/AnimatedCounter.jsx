import React, { useEffect, useState } from 'react';
import { animate, useReducedMotion } from 'motion/react';

export const AnimatedCounter = ({ value = 0, duration = 0.75, className = '' }) => {
  const numericValue = Number(value) || 0;
  const shouldReduceMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(shouldReduceMotion ? numericValue : 0);

  useEffect(() => {
    if (shouldReduceMotion) {
      setDisplayValue(numericValue);
      return;
    }

    const controls = animate(0, numericValue, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => {
        setDisplayValue(Math.round(latest));
      },
    });

    return () => controls.stop();
  }, [numericValue, duration, shouldReduceMotion]);

  return <span className={`tabular-nums ${className}`}>{displayValue}</span>;
};
