import React, { useEffect, useState } from 'react';
import { QrCode } from 'lucide-react';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Select from '../../components/common/Select.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import QRScanner from '../../components/attendance/QRScanner.jsx';
import DetectedPersonCard from '../../components/attendance/DetectedPersonCard.jsx';
import { useToast } from '../../hooks/useToast.js';
import * as classService from '../../services/classService.js';
import * as attendanceService from '../../services/attendanceService.js';

const todayStr = () => new Date().toISOString().slice(0, 10);

export default function ReceptionQRAttendance() {
  const toast = useToast();

  const [mode, setMode] = useState('student');
  const [classes, setClasses] = useState([]);
  const [classId, setClassId] = useState('');

  const [detected, setDetected] = useState(null); // { kind, person, unauthorized, alreadyMarked }
  const [status, setStatus] = useState('Present');
  const [marking, setMarking] = useState(false);

  useEffect(() => {
    const loadOptions = async () => {
      try {
        const classesRes = await classService.getClasses();
        setClasses(classesRes.items);
        if (classesRes.items.length) setClassId(classesRes.items[0]._id);
      } catch (err) {
        toast(err.message, 'error');
      }
    };
    loadOptions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const runLookup = async (params) => {
    try {
      const res = await attendanceService.lookupPerson({
        ...params,
        classId: mode === 'student' ? classId : undefined,
        date: todayStr(),
      });
      setDetected(res);
      setStatus('Present');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const handleQrDetect = (token) => runLookup({ qrToken: token });
  const handleManualSubmit = (code) => runLookup({ kind: mode, code });

  const handleMark = async () => {
    setMarking(true);
    try {
      const res = await attendanceService.scanAndMark({
        kind: mode,
        code: detected.kind === 'student' ? detected.person.studentId : detected.person.teacherId,
        classId: mode === 'student' ? classId : undefined,
        date: todayStr(),
        status,
      });
      toast(res.message || 'Attendance marked successfully');
      setDetected(null);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setMarking(false);
    }
  };

  return (
    <div>
      <SectionHeader title="Attendance Scanner" subtitle="Scan a student or staff QR code to mark attendance" />

      <div className="flex gap-2 mb-5">
        {['student', 'teacher'].map((m) => (
          <button
            key={m}
            onClick={() => {
              setMode(m);
              setDetected(null);
            }}
            className={`px-3.5 py-2 rounded-lg text-sm font-medium capitalize transition-all duration-200 ${
              mode === m ? 'bg-titan-accentSoft text-titan-accent' : 'text-titan-sub border border-titan-border'
            }`}
          >
            {m}s
          </button>
        ))}
      </div>

      {mode === 'student' && (
        <Card className="p-4 mb-5 max-w-xl">
          <Select label="Class" value={classId} onChange={(e) => setClassId(e.target.value)}>
            {classes.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </Select>
          <p className="text-[11px] mt-2 text-titan-sub">
            Attendance is marked once per student per day - not per subject.
          </p>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <QRScanner
          onQrDetect={handleQrDetect}
          onManualSubmit={handleManualSubmit}
          placeholder={mode === 'student' ? 'e.g. ST-1024' : 'e.g. TCH-101'}
        />
        {detected ? (
          <DetectedPersonCard
            person={detected.person}
            kind={detected.kind}
            status={status}
            setStatus={setStatus}
            onMark={handleMark}
            marking={marking}
            alreadyMarked={detected.alreadyMarked}
            unauthorized={detected.unauthorized}
          />
        ) : (
          <Card className="p-6">
            <EmptyState icon={QrCode} title="No one detected yet" subtitle="Scan or enter an ID to identify a student or teacher." />
          </Card>
        )}
      </div>
    </div>
  );
}
