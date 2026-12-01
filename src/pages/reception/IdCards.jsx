import React, { useEffect, useState } from 'react';
import { CreditCard, Search } from 'lucide-react';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Select from '../../components/common/Select.jsx';
import Avatar from '../../components/common/Avatar.jsx';
import LoadingState from '../../components/common/LoadingState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import IdCardPreview from '../../components/idcards/IdCardPreview.jsx';
import { useToast } from '../../hooks/useToast.js';
import * as idCardService from '../../services/idCardService.js';
import * as classService from '../../services/classService.js';

export default function IdCards() {
  const toast = useToast();

  const [type, setType] = useState('student');
  const [items, setItems] = useState([]);
  const [classes, setClasses] = useState([]);
  const [classFilter, setClassFilter] = useState('');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [selected, setSelected] = useState(null);
  const [card, setCard] = useState(null);
  const [cardLoading, setCardLoading] = useState(false);
  const [regenerating, setRegenerating] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    setSelected(null);
    setCard(null);
    try {
      const params = { type };
      if (type === 'student' && classFilter) params.classId = classFilter;
      if (query) params.search = query;
      const [listRes, classesRes] = await Promise.all([
        idCardService.listIdCards(params),
        classService.getClasses(),
      ]);
      setItems(listRes.items);
      setClasses(classesRes.items);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type, classFilter]);

  const handleSearch = (e) => {
    e.preventDefault();
    load();
  };

  const handleSelect = async (item) => {
    setSelected(item);
    setCardLoading(true);
    setCard(null);
    try {
      const res = type === 'student'
        ? await idCardService.getStudentIdCard(item._id)
        : await idCardService.getTeacherIdCard(item._id);
      setCard(res.card);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setCardLoading(false);
    }
  };

  const handleRegenerate = async () => {
    if (!selected) return;
    setRegenerating(true);
    try {
      const res = type === 'student'
        ? await idCardService.regenerateStudentQr(selected._id)
        : await idCardService.regenerateTeacherQr(selected._id);
      setCard((c) => ({ ...c, qrImage: res.qrImage }));
      toast('QR code regenerated');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setRegenerating(false);
    }
  };

  return (
    <div>
      <SectionHeader title="ID Cards" subtitle="Generate and print student & staff ID cards" />

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        <Card className="lg:col-span-2">
          <div className="p-4 border-b border-titan-border space-y-3">
            <div className="flex gap-2">
              {['student', 'teacher'].map((t) => (
                <button
                  key={t}
                  onClick={() => setType(t)}
                  className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium capitalize border ${
                    type === t ? 'bg-titan-accentSoft border-titan-accent text-titan-accent' : 'border-titan-border text-titan-sub'
                  }`}
                >
                  {t}s
                </button>
              ))}
            </div>
            <form onSubmit={handleSearch} className="flex items-center gap-2 rounded-lg px-3 py-2 bg-titan-bg border border-titan-border">
              <Search size={14} className="text-titan-sub" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name or ID..."
                className="bg-transparent outline-none text-sm w-full"
              />
            </form>
            {type === 'student' && (
              <Select value={classFilter} onChange={(e) => setClassFilter(e.target.value)}>
                <option value="">All Classes</option>
                {classes.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </Select>
            )}
          </div>

          {loading ? (
            <LoadingState label="Loading..." />
          ) : error ? (
            <ErrorState message={error} onRetry={load} />
          ) : items.length === 0 ? (
            <EmptyState icon={CreditCard} title="No records found" />
          ) : (
            <div className="divide-y divide-titan-border max-h-[520px] overflow-y-auto">
              {items.map((item) => (
                <button
                  key={item._id}
                  onClick={() => handleSelect(item)}
                  className={`w-full flex items-center gap-2.5 px-4 py-3 text-left hover:bg-slate-50 ${
                    selected?._id === item._id ? 'bg-titan-accentSoft' : ''
                  }`}
                >
                  <Avatar name={item.name} size={30} photo={item.photo} />
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate text-titan-text">{item.name}</p>
                    <p className="text-xs text-titan-sub">{type === 'student' ? item.studentId : item.teacherId}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </Card>

        <div className="lg:col-span-3">
          {!selected ? (
            <Card className="p-10">
              <EmptyState icon={CreditCard} title="Select a record" subtitle="Choose a student or teacher on the left to preview their ID card." />
            </Card>
          ) : cardLoading ? (
            <Card className="p-10"><LoadingState label="Generating card..." /></Card>
          ) : (
            <IdCardPreview card={card} onRegenerate={handleRegenerate} regenerating={regenerating} canRegenerate />
          )}
        </div>
      </div>
    </div>
  );
}
