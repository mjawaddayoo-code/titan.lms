import React from 'react';
import { Loader2 } from 'lucide-react';

export default function LoadingState({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <Loader2 size={22} className="text-titan-accent animate-spin mb-3" />
      <p className="text-sm text-titan-sub">{label}</p>
    </div>
  );
}
