import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, UserPlus, KeyRound, Mail, CreditCard, Printer } from 'lucide-react';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import LoadingState from '../../components/common/LoadingState.jsx';
import StudentRegistrationWizard from '../../components/students/StudentRegistrationWizard.jsx';
import WelcomeLetterDialog from '../../components/welcome/WelcomeLetterDialog.jsx';
import { useToast } from '../../hooks/useToast.js';
import * as studentService from '../../services/studentService.js';
import * as classService from '../../services/classService.js';

export default function RegisterStudent() {
  const toast = useToast();
  const navigate = useNavigate();

  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState(null); // { item, credentials, emailSent }
  const [lastPayload, setLastPayload] = useState(null);
  const [welcomeOpen, setWelcomeOpen] = useState(false);
  const [wizardKey, setWizardKey] = useState(0); // bump to remount the wizard with a fresh state

  const loadReferenceData = async () => {
    setLoading(true);
    try {
      const classesRes = await classService.getClasses();
      setClasses(classesRes.items);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReferenceData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (payload) => {
    setSaving(true);
    try {
      const res = await studentService.createStudent(payload);
      toast(`Student registered - code ${res.item.studentId}`);
      setResult(res);
      setLastPayload(payload);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const registerAnother = async () => {
    setResult(null);
    setLastPayload(null);
    setWizardKey((k) => k + 1);
    await loadReferenceData();
  };

  const classDoc = lastPayload ? classes.find((c) => c._id === lastPayload.classId) : null;

  return (
    <div>
      <SectionHeader title="Register Student" subtitle="Register a student and issue their login credentials." />

      {loading ? (
        <Card><LoadingState label="Loading..." /></Card>
      ) : result ? (
        <Card className="p-6 max-w-lg mx-auto text-center">
          <div className="w-14 h-14 rounded-full bg-titan-successSoft flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 size={26} className="text-titan-success" />
          </div>
          <p className="text-base font-semibold text-titan-text">{result.item.name} registered successfully</p>
          <p className="text-sm text-titan-sub mt-1">Student Code: <span className="font-mono font-semibold text-titan-text">{result.item.studentId}</span></p>
          <p className="text-sm text-titan-sub mt-1">Roll Number: <span className="font-mono font-semibold text-titan-text">{result.item.studentId || String(result.item.roll ?? '').padStart(6, '0')}</span></p>

          <div className="mt-5 rounded-lg border border-titan-border bg-titan-bg px-4 py-3 text-left text-sm space-y-2">
            <div className="flex items-center gap-2"><KeyRound size={14} className="text-titan-sub" /> <span className="text-titan-sub">Login {result.credentials.loginId === result.item.studentId ? '(Student ID)' : '(Email)'}:</span> <span className="font-mono text-titan-text">{result.credentials.loginId}</span></div>
            <div className="flex items-center gap-2"><KeyRound size={14} className="text-titan-sub" /> <span className="text-titan-sub">Password:</span> <span className="font-mono text-titan-text">{result.credentials.password}</span></div>
            <div className="flex items-center gap-2"><Mail size={14} className="text-titan-sub" /> <span className="text-titan-sub">Welcome email:</span> <span className="text-titan-text">{result.emailSent ? 'Sent' : 'Not sent (SMTP not configured)'}</span></div>

          </div>

          <div className="flex items-center justify-center gap-2 mt-6 flex-wrap">
            <Button onClick={() => setWelcomeOpen(true)}><Printer size={14} /> Print Welcome Letter</Button>
            <Button variant="outline" onClick={() => navigate('/reception/id-cards')}><CreditCard size={14} /> Generate ID Card</Button>
            <Button variant="outline" onClick={registerAnother}><UserPlus size={14} /> Register Another</Button>
            <Button variant="ghost" onClick={() => navigate('/reception/dashboard')}>Done</Button>
          </div>
        </Card>
      ) : (
        <StudentRegistrationWizard
          key={wizardKey}
          classes={classes}
          onSubmit={handleSubmit}
          submitting={saving}
        />
      )}

      <WelcomeLetterDialog
        open={welcomeOpen}
        type="student"
        person={result ? { ...result.item, className: classDoc?.name } : null}
        credentials={result?.credentials}
        emailSent={result?.emailSent}
        onClose={() => setWelcomeOpen(false)}
      />
    </div>
  );
}
