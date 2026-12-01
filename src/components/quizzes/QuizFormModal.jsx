import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import Modal from '../common/Modal.jsx';
import Input from '../common/Input.jsx';
import Select from '../common/Select.jsx';
import Button from '../common/Button.jsx';

const EMPTY_QUESTION = () => ({ text: '', options: ['', ''], correctOptionIndex: 0, marks: 1 });
const EMPTY_FORM = { title: '', subject: '', classes: [], duration: '', date: '', questions: [EMPTY_QUESTION()] };

const toDateInput = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');

export default function QuizFormModal({ open, mode, initialData, subjects, classes, onClose, onSubmit, submitting }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!open) return;
    if (mode === 'edit' && initialData) {
      setForm({
        title: initialData.title || '',
        subject: initialData.subject?._id || initialData.subject || '',
        classes: (initialData.classes || []).map((c) => c._id || c),
        duration: initialData.duration || '',
        date: toDateInput(initialData.date),
        questions: (initialData.questions || []).length
          ? initialData.questions.map((q) => ({
              text: q.text || '',
              options: q.options?.length ? q.options : ['', ''],
              correctOptionIndex: q.correctOptionIndex ?? 0,
              marks: q.marks ?? 1,
            }))
          : [EMPTY_QUESTION()],
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setErrors({});
  }, [open, mode, initialData]);

  const validate = () => {
    const next = {};
    if (!form.title.trim()) next.title = 'Title is required';
    if (!form.subject) next.subject = 'Subject is required';
    if (!form.classes.length) next.classes = 'Select at least one class';
    if (!form.duration) next.duration = 'Duration is required';
    if (!form.date) next.date = 'Date is required';
    const badQuestion = form.questions.some((q) => !q.text.trim() || q.options.some((o) => !o.trim()));
    if (badQuestion) next.questions = 'Every question needs text and all options filled';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const toggleClass = (id) => {
    setForm((f) => ({
      ...f,
      classes: f.classes.includes(id) ? f.classes.filter((c) => c !== id) : [...f.classes, id],
    }));
  };

  const updateQuestion = (idx, patch) => {
    setForm((f) => ({ ...f, questions: f.questions.map((q, i) => (i === idx ? { ...q, ...patch } : q)) }));
  };

  const updateOption = (qIdx, oIdx, value) => {
    setForm((f) => ({
      ...f,
      questions: f.questions.map((q, i) =>
        i === qIdx ? { ...q, options: q.options.map((o, oi) => (oi === oIdx ? value : o)) } : q
      ),
    }));
  };

  const addOption = (qIdx) => {
    setForm((f) => ({
      ...f,
      questions: f.questions.map((q, i) => (i === qIdx ? { ...q, options: [...q.options, ''] } : q)),
    }));
  };

  const removeOption = (qIdx, oIdx) => {
    setForm((f) => ({
      ...f,
      questions: f.questions.map((q, i) =>
        i === qIdx
          ? {
              ...q,
              options: q.options.filter((_, oi) => oi !== oIdx),
              correctOptionIndex: q.correctOptionIndex >= q.options.length - 1 ? 0 : q.correctOptionIndex,
            }
          : q
      ),
    }));
  };

  const addQuestion = () => setForm((f) => ({ ...f, questions: [...f.questions, EMPTY_QUESTION()] }));
  const removeQuestion = (idx) => setForm((f) => ({ ...f, questions: f.questions.filter((_, i) => i !== idx) }));

  const handleSave = () => {
    if (!validate()) return;
    onSubmit({ ...form, duration: Number(form.duration) });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === 'add' ? 'Add Quiz' : 'Edit Quiz'}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={submitting}>Cancel</Button>
          <Button onClick={handleSave} loading={submitting}>Save Quiz</Button>
        </>
      }
    >
      <div className="space-y-3">
        <Input label="Quiz Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} error={errors.title} placeholder="e.g. Chapter 3 Quiz" />

        <div className="grid grid-cols-3 gap-3">
          <Select label="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} error={errors.subject}>
            <option value="">Select</option>
            {subjects.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
          </Select>
          <Input label="Duration (min)" type="number" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} error={errors.duration} />
          <Input label="Date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} error={errors.date} />
        </div>

        <div>
          <span className="block text-xs font-medium mb-1.5 text-titan-sub">Classes</span>
          <div className="flex flex-wrap gap-2 p-2.5 rounded-lg border border-titan-border max-h-28 overflow-y-auto">
            {classes.length === 0 && <span className="text-xs text-titan-sub">No classes yet</span>}
            {classes.map((c) => {
              const checked = form.classes.includes(c._id);
              return (
                <label
                  key={c._id}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs cursor-pointer border ${
                    checked ? 'bg-titan-accentSoft border-titan-accent text-titan-accent' : 'border-titan-border text-titan-sub'
                  }`}
                >
                  <input type="checkbox" className="hidden" checked={checked} onChange={() => toggleClass(c._id)} />
                  {c.name}
                </label>
              );
            })}
          </div>
          {errors.classes && <span className="block text-xs mt-1 text-titan-danger">{errors.classes}</span>}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="block text-xs font-medium text-titan-sub">Questions</span>
            <Button variant="outline" size="sm" onClick={addQuestion} type="button">
              <Plus size={13} /> Add Question
            </Button>
          </div>
          {errors.questions && <p className="text-xs mb-2 text-titan-danger">{errors.questions}</p>}
          <div className="space-y-3">
            {form.questions.map((q, qIdx) => (
              <div key={qIdx} className="p-3 rounded-lg border border-titan-border space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    value={q.text}
                    onChange={(e) => updateQuestion(qIdx, { text: e.target.value })}
                    placeholder={`Question ${qIdx + 1}`}
                    className="flex-1 rounded-lg px-3 py-2 text-sm outline-none border border-titan-border focus:border-[#526b91] text-titan-text bg-white"
                  />
                  <input
                    type="number"
                    min={1}
                    value={q.marks}
                    onChange={(e) => updateQuestion(qIdx, { marks: Number(e.target.value) })}
                    className="w-16 rounded-lg px-2 py-2 text-sm outline-none border border-titan-border text-titan-text bg-white"
                    title="Marks"
                  />
                  {form.questions.length > 1 && (
                    <button onClick={() => removeQuestion(qIdx)} className="p-2 rounded-lg hover:bg-slate-100">
                      <Trash2 size={14} className="text-titan-danger" />
                    </button>
                  )}
                </div>
                <div className="space-y-1.5 pl-1">
                  {q.options.map((opt, oIdx) => (
                    <div key={oIdx} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name={`correct-${qIdx}`}
                        checked={q.correctOptionIndex === oIdx}
                        onChange={() => updateQuestion(qIdx, { correctOptionIndex: oIdx })}
                        title="Mark as correct answer"
                      />
                      <input
                        value={opt}
                        onChange={(e) => updateOption(qIdx, oIdx, e.target.value)}
                        placeholder={`Option ${oIdx + 1}`}
                        className="flex-1 rounded-lg px-3 py-1.5 text-sm outline-none border border-titan-border focus:border-[#526b91] text-titan-text bg-white"
                      />
                      {q.options.length > 2 && (
                        <button onClick={() => removeOption(qIdx, oIdx)} className="p-1 rounded-lg hover:bg-slate-100">
                          <Trash2 size={12} className="text-titan-sub" />
                        </button>
                      )}
                    </div>
                  ))}
                  <button onClick={() => addOption(qIdx)} className="text-xs font-medium text-titan-accent">
                    + Add option
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}
