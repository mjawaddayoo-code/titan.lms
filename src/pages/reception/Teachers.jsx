import React, { useState } from 'react';
import { Search, Info } from 'lucide-react';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import LoadingState from '../../components/common/LoadingState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import TeacherTable from '../../components/teachers/TeacherTable.jsx';
import TeacherProfileModal from '../../components/teachers/TeacherProfileModal.jsx';
import { useServerTable } from '../../hooks/useServerTable.js';
import * as teacherService from '../../services/teacherService.js';

// Read-only for reception - teacher accounts are created/edited/removed by
// admin only (see backend/routes/teacherRoutes.js). Reception can still
// look teachers up here for directory/search purposes.
export default function ReceptionTeachers() {
  const [viewing, setViewing] = useState(null);

  const {
    items: teachers, total, page, setPage, query, setQuery, totalPages, loading, error, reload,
  } = useServerTable(teacherService.getTeachers);

  return (
    <div>
      <SectionHeader title="Teachers" subtitle={loading ? 'Loading...' : `${total} teachers on staff`} />

      <Card className="p-3.5 mb-4 flex items-center gap-2 text-xs text-titan-sub bg-titan-accentSoft border-titan-accent/20">
        <Info size={14} className="text-titan-accent shrink-0" />
        Teacher accounts are registered and managed by admin only. Contact an admin to add or update a teacher.
      </Card>

      <Card>
        <div className="flex items-center gap-3 p-4 border-b border-titan-border flex-wrap">
          <div className="flex items-center gap-2 rounded-lg px-3 py-2 flex-1 min-w-[200px] max-w-sm bg-titan-bg border border-titan-border">
            <Search size={14} className="text-titan-sub" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search teachers..."
              className="bg-transparent outline-none text-sm w-full"
            />
          </div>
        </div>

        {loading ? (
          <LoadingState label="Loading teachers..." />
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : (
          <>
            <TeacherTable teachers={teachers} onView={setViewing} />

            <Pagination page={page} totalPages={totalPages} setPage={setPage} />
          </>
        )}
      </Card>

      <TeacherProfileModal open={!!viewing} teacher={viewing} onClose={() => setViewing(null)} />
    </div>
  );
}
