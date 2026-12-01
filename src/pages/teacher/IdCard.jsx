import React, { useEffect, useState } from 'react';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import Card from '../../components/common/Card.jsx';
import LoadingState from '../../components/common/LoadingState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import IdCardPreview from '../../components/idcards/IdCardPreview.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import * as idCardService from '../../services/idCardService.js';

export default function IdCard() {
  const { user } = useAuth();
  const [card, setCard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    if (!user?.teacher?._id) {
      setError('Your teacher profile is not linked to this account yet. Contact the admin.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await idCardService.getTeacherIdCard(user.teacher._id);
      setCard(res.card);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.teacher?._id]);

  return (
    <div>
      <SectionHeader title="My ID Card" subtitle="Your staff identification card" />
      {loading ? (
        <Card className="p-10"><LoadingState label="Loading your ID card..." /></Card>
      ) : error ? (
        <Card className="p-10"><ErrorState message={error} onRetry={load} /></Card>
      ) : (
        <IdCardPreview card={card} />
      )}
    </div>
  );
}
