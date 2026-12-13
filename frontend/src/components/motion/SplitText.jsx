import React from 'react';
import { motion } from 'framer-motion';
import { designTokens } from '../../design/tokens.js';

export const SplitText = ({ children, className, by = 'words', delay = 0 }) => {
  const segments = String(children).trim().split(by === 'chars' ? '' : ' ');

  return (
    <span className={className} aria-label={children}>
      {segments.map((segment, index) => (
        <span key={`${segment}-${index}`} style={{ display: 'inline-block', overflow: 'hidden', marginRight: by === 'words' ? '0.22em' : 0 }}>
          <motion.span
            aria-hidden="true"
            style={{ display: 'inline-block' }}
            initial={{ y: '110%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            transition={{
              duration: 1.05,
              delay: delay + index * 0.09,
              ease: designTokens.motion.easeOut
            }}
          >
            {segment}
          </motion.span>
        </span>
      ))}
    </span>
  );
};
