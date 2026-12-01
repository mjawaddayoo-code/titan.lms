import React from 'react';
import { AlertTriangle } from 'lucide-react';
import Button from './Button.jsx';

export default function ErrorState({ message = 'Something went wrong.', onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="p-3 rounded-full mb-3 bg-titan-dangerSoft">
        <AlertTriangle size={22} className="text-titan-danger" />
      </div>
      <p className="text-sm font-medium text-titan-text">Couldn't load this data</p>
      <p className="text-xs mt-1 max-w-xs text-titan-sub">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-4" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
