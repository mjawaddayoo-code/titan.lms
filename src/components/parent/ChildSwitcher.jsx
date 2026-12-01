import React from 'react';
import { Baby } from 'lucide-react';
import Select from '../common/Select.jsx';
import { useChild } from '../../hooks/useChild.js';

export default function ChildSwitcher() {
  const { children, selectedId, setSelectedId } = useChild();

  if (children.length <= 1) return null; // nothing to switch between

  return (
    <div className="flex items-center gap-2 mb-5">
      <Baby size={16} className="text-titan-sub" />
      <Select value={selectedId} onChange={(e) => setSelectedId(e.target.value)} className="max-w-[220px]">
        {children.map((c) => (
          <option key={c._id} value={c._id}>{c.name} ({c.class?.name})</option>
        ))}
      </Select>
    </div>
  );
}
