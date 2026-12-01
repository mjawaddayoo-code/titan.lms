import React from 'react';

export default function Card({ children, className = '', style = {} }) {
  return (
    <div
      className={`rounded-2xl border border-titan-border bg-titan-card ${className}`}
      style={style}
    >
      {children}
    </div>
  );
}
