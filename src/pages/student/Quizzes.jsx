import React, { useEffect, useState } from 'react';
import { HelpCircle, Check } from 'lucide-react';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import Badge, { statusTone } from '../../components/common/Badge.jsx';
import LoadingState from '../../components/common/LoadingState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { useToast } from '../../hooks/useToast.js';
import * as quizService from '../../services/quizService.js';

const fmtDate = (d) => (d ? new Date(d).toLocaleDateString() : '-');

export default function Quizzes() {
  const toast = useToast();
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [active, setActive] = useState(null); // quiz being attempted
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null); // { quizId, score, total }

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await quizService.getQuizzes();
      setQuizzes(res.items);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const startQuiz = (quiz) => {
    setActive(quiz);
    setAnswers({});
    setResult(null);
  };

  const handleAttempt = async () => {
    const answerArray = active.questions.map((_, i) => answers[i] ?? -1);
    setSubmitting(true);
    try {
      const res = await quizService.attemptQuiz(active._id, answerArray);
      setResult({ quizId: active._id, score: res.score, total: res.total });
      toast(`Scored ${res.score}/${res.total}`);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <SectionHeader title="Quizzes" subtitle={loading ? 'Loading...' : `${quizzes.length} quizzes for your class`} />

      {loading ? (
        <Card><LoadingState label="Loading quizzes..." /></Card>
      ) : error ? (
        <Card><ErrorState message={error} onRetry={load} /></Card>
      ) : quizzes.length === 0 ? (
        <Card><EmptyState icon={HelpCircle} title="No quizzes yet" subtitle="Quizzes from your teachers will appear here." /></Card>
      ) : !active ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {quizzes.map((q) => (
            <Card key={q._id} className="p-5">
              <div className="p-2.5 rounded-xl inline-flex bg-titan-accentSoft mb-3">
                <HelpCircle size={18} className="text-titan-accent" />
              </div>
              <p className="font-semibold text-sm text-titan-text">{q.title}</p>
              <p className="text-xs mt-1 text-titan-sub">{q.subject?.name || 'No subject'}</p>
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-titan-border text-xs text-titan-sub">
                <span>{(q.questions || []).length} questions • {q.duration} min</span>
                <Badge tone={statusTone(q.status)}>{q.status}</Badge>
              </div>
              <Button size="sm" className="w-full justify-center mt-3" onClick={() => startQuiz(q)}>
                Start Quiz
              </Button>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-6 max-w-xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm font-semibold text-titan-text">{active.title}</p>
              <p className="text-xs text-titan-sub">{active.subject?.name} • {fmtDate(active.date)}</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => setActive(null)}>Back to list</Button>
          </div>

          {result ? (
            <div className="text-center py-6">
              <div className="p-3 rounded-full inline-flex mb-3 bg-titan-successSoft">
                <Check size={22} className="text-titan-success" />
              </div>
              <p className="text-lg font-semibold text-titan-text">You scored {result.score}/{result.total}</p>
              <Button variant="outline" size="sm" className="mt-4" onClick={() => setActive(null)}>Back to Quizzes</Button>
            </div>
          ) : (
            <div className="space-y-5">
              {active.questions.map((q, qi) => (
                <div key={qi}>
                  <p className="text-sm font-medium mb-2 text-titan-text">{qi + 1}. {q.text}</p>
                  <div className="space-y-1.5">
                    {q.options.map((opt, oi) => (
                      <label key={oi} className="flex items-center gap-2 text-sm text-titan-text">
                        <input
                          type="radio"
                          name={`q-${qi}`}
                          checked={answers[qi] === oi}
                          onChange={() => setAnswers((a) => ({ ...a, [qi]: oi }))}
                        />
                        {opt}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
              <Button onClick={handleAttempt} loading={submitting} className="w-full justify-center">
                Submit Quiz
              </Button>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
