import React from 'react';
import { createPortal } from 'react-dom';

// Rendered on <body> so blurred/transformed parents can never offset it from the finger
export default function DragGhost({ word, ghostRef, className }) {
  return createPortal(
    <div
      ref={ghostRef}
      style={{
        position: 'fixed',
        left: 0,
        top: 0,
        backgroundColor: word.color.bg,
        borderColor: word.color.border,
        color: word.color.text,
        zIndex: 9999,
        pointerEvents: 'none',
        willChange: 'transform',
      }}
      className={`rounded-2xl border-b-4 font-body-custom font-bold shadow-2xl ${className}`}
    >
      {word.text}
    </div>,
    document.body
  );
}
