import React, { useState } from 'react';
import {
  Printer,
  RotateCw,
  Download,
  CalendarDays,
  ShieldCheck,
  QrCode,
  Building2,
} from 'lucide-react';
import Button from '../common/Button.jsx';
import Logo from '../common/Logo.jsx';

const fmtDate = (d) =>
  d
    ? new Date(d).toLocaleDateString('en-US', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : '-';

export default function IdCardPreview({
  card,
  onRegenerate,
  regenerating,
  canRegenerate = false,
}) {
  const [downloading, setDownloading] = useState(false);

  if (!card) return null;

  // IMPORTANT:
  // Keep this variable name exactly as "isStudent"
  const isStudent = card.type === 'student';

  const idNumber = isStudent
    ? card.studentId
    : card.teacherId;

  const fallbackPhoto = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
    card.name || 'User'
  )}`;

  const className = isStudent
    ? `${card.class || '-'}${
        card.section ? `-${card.section}` : ''
      }`
    : '-';

  /* =========================================================
     DOWNLOAD FRONT + BACK
  ========================================================= */

  const handleDownload = async () => {
    setDownloading(true);

    try {
      const { default: html2canvas } =
        await import('html2canvas');

      const front = document.getElementById('id-card-front');
      const back = document.getElementById('id-card-back');

      if (!front || !back) {
        console.error('ID card elements not found.');
        return;
      }

      const options = {
        scale: 4,
        backgroundColor: '#ffffff',
        useCORS: true,
        allowTaint: false,
        logging: false,
      };

      const frontCanvas = await html2canvas(
        front,
        options
      );

      const backCanvas = await html2canvas(
        back,
        options
      );

      const safeName = (card.name || 'id-card')
        .replace(/\s+/g, '-')
        .toLowerCase();

      const downloadCanvas = (canvas, side) => {
        const link = document.createElement('a');

        link.download = `${safeName}-${
          idNumber || ''
        }-${side}.png`;

        link.href = canvas.toDataURL(
          'image/png',
          1.0
        );

        link.click();
      };

      downloadCanvas(frontCanvas, 'front');
      downloadCanvas(backCanvas, 'back');
    } catch (error) {
      console.error(
        'Failed to export ID card:',
        error
      );
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-8">

      {/* =====================================================
          FRONT SIDE
      ====================================================== */}

      <div>
        <div className="mb-3 text-center print:hidden">
          <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Front Side
          </span>
        </div>

        <div
          id="id-card-front"
          className="
            relative
            mx-auto
            w-[360px]
            overflow-hidden
            rounded-2xl
            border
            border-[#C9A34A]/70
            bg-white
            shadow-[0_12px_35px_rgba(17,29,58,0.16)]
            print:shadow-none
          "
        >

          {/* TITAN TRAINING CENTER HEADER */}

          <div className="bg-gradient-to-r from-[#111D3A] via-[#17264A] to-[#111D3A] px-5 py-3.5 text-white">
            <div className="flex items-center gap-3">

              <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white">
                <Logo
                  size={27}
                  showWordmark={false}
                />
              </div>

              <div className="min-w-0">
                <h2 className="truncate text-sm font-bold uppercase tracking-wide">
                  {card.school?.name ||
                    'Titan Training Center'}
                </h2>

                <p className="mt-0.5 text-[8px] uppercase tracking-[0.15em] text-white/70">
                  {isStudent
                    ? 'Training Center Identification Card'
                    : 'Trainer Identification Card'}
                </p>
              </div>

            </div>
          </div>

          {/* ACCENT LINE */}

          <div className="h-1 bg-gradient-to-r from-[#B78A2E] via-[#E4C16B] to-[#B78A2E]" />

          {/* IDENTIFICATION */}

          <div className="px-5 pt-4">
            <div className="flex items-start justify-between gap-3">

              <div>
                <p className="text-[8px] font-semibold uppercase tracking-[0.2em] text-slate-400">
                  Identification Number
                </p>

                <p className="mt-1 text-sm font-bold tracking-wide text-[#17264A]">
                  {idNumber || '-'}
                </p>
              </div>

              <div className="rounded-md border border-[#C9A34A]/70 bg-[#FBF7EB] px-2.5 py-1">
                <span className="text-[8px] font-bold uppercase tracking-wider text-[#17264A]">
                  {isStudent
                    ? 'STUDENT'
                    : 'TRAINER'}
                </span>
              </div>

            </div>
          </div>

          {/* PROFILE */}

          <div className="px-5 pt-4">
            <div className="flex gap-4">

              {/* PHOTO */}

              <div className="shrink-0">
                <div className="h-[105px] w-[88px] overflow-hidden rounded-xl border-[3px] border-[#C9A34A] bg-slate-100">

                  <img
                    src={
                      card.photo ||
                      fallbackPhoto
                    }
                    alt={
                      card.name || 'Profile'
                    }
                    crossOrigin="anonymous"
                    className="h-full w-full object-cover"
                  />

                </div>
              </div>

              {/* NAME + BASIC INFORMATION */}

              <div className="min-w-0 flex-1 pt-1">

                <p className="text-[8px] font-semibold uppercase tracking-wide text-slate-400">
                  Full Name
                </p>

                <h3 className="mt-1 break-words text-base font-bold leading-tight text-slate-900">
                  {card.name || '-'}
                </h3>

                <div className="my-2.5 h-px bg-slate-200" />

                {isStudent ? (
                  <>
                    <InfoRow
                      label="Course Batch"
                      value={card.course || className}
                    />

                    <InfoRow
                      label="Roll No."
                      value={
                        card.roll ?? '-'
                      }
                    />
                  </>
                ) : (
                  <>
                    <InfoRow
                      label="Course"
                      value={
                        card.subject || '-'
                      }
                    />

                    <InfoRow
                      label="Assigned Batches"
                      value={
                        (
                          card.classes ||
                          []
                        ).join(', ') || '-'
                      }
                    />
                  </>
                )}

              </div>
            </div>
          </div>

          {/* DETAILS */}

          <div className="mx-5 mt-4 overflow-hidden rounded-xl border border-slate-200">

            {isStudent ? (
              <>
                <DetailRow
                  label="Student ID"
                  value={
                    card.studentId || '-'
                  }
                />

                <DetailRow
                  label="Course Batch"
                  value={card.course || className}
                />

                <DetailRow
                  label="Roll Number"
                  value={
                    card.roll ?? '-'
                  }
                />
              </>
            ) : (
              <>
                <DetailRow
                  label="Trainer ID"
                  value={
                    card.teacherId || '-'
                  }
                />

                <DetailRow
                  label="Course"
                  value={
                    card.subject || '-'
                  }
                />

                <DetailRow
                  label="Assigned Batches"
                  value={
                    (
                      card.classes ||
                      []
                    ).join(', ') || '-'
                  }
                />
              </>
            )}

          </div>

          {/* DATES */}

          <div className="mx-5 mt-3 grid grid-cols-2 gap-2">

            <DateBox
              icon={
                <CalendarDays size={11} />
              }
              label="Issued"
              value={fmtDate(
                card.issuedAt
              )}
            />

            <DateBox
              icon={
                <ShieldCheck size={11} />
              }
              label="Valid Till"
              value={fmtDate(
                card.validUntil
              )}
            />

          </div>

          {/* SIGNATURE */}

          <div className="mx-5 mt-3 flex justify-end">
            <div className="w-28 text-center">

              <div className="border-b border-slate-400 pb-1">
                <span className="text-[8px] text-slate-400">
                  Authorized
                </span>
              </div>

              <p className="mt-1 text-[7px] text-slate-400">
                Authorized Signature
              </p>

            </div>
          </div>

          {/* FRONT FOOTER */}

          <div className="mt-3 border-t border-slate-200 bg-slate-50 px-5 py-2.5">

            <p className="truncate text-center text-[8px] font-medium text-slate-500">
              {card.school?.address ||
                'School Campus'}
            </p>

          </div>

        </div>
      </div>


      {/* =====================================================
          BACK SIDE - COMPACT
      ====================================================== */}

      <div>
        <div className="mb-3 text-center print:hidden">
          <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Back Side
          </span>
        </div>

        <div
          id="id-card-back"
          className="
            relative
            mx-auto
            w-[360px]
            overflow-hidden
            rounded-2xl
            border
            border-[#C9A34A]/70
            bg-white
            shadow-[0_12px_35px_rgba(17,29,58,0.16)]
            print:shadow-none
          "
        >

          {/* BACK HEADER */}

          <div className="bg-gradient-to-r from-[#111D3A] via-[#17264A] to-[#111D3A] px-5 py-3.5 text-white">

            <div className="flex items-center gap-3">

              <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white">
                <Logo
                  size={27}
                  showWordmark={false}
                />
              </div>

              <div className="min-w-0">

                <p className="truncate text-xs font-bold uppercase tracking-wide">
                  {card.school?.name ||
                    'Titan Training Center'}
                </p>

                <p className="mt-0.5 text-[8px] uppercase tracking-[0.15em] text-white/70">
                  Official Titan Identification
                </p>

              </div>

            </div>

          </div>

          {/* ACCENT */}

          <div className="h-1 bg-gradient-to-r from-[#B78A2E] via-[#E4C16B] to-[#B78A2E]" />

          {/* VERIFICATION TITLE */}

          <div className="px-5 pt-4 text-center">

            <h3 className="text-sm font-bold uppercase tracking-wide text-[#17264A]">
              ID Card Verification
            </h3>

            <p className="mt-1 text-[8px] text-slate-500">
              Scan this QR code to verify this ID card
            </p>

          </div>

          {/* QR CODE */}

          <div className="flex justify-center pt-3">

            <div className="rounded-lg border border-slate-200 bg-white p-2">

              {card.qrImage ? (
                <img
                  src={card.qrImage}
                  alt="ID verification QR code"
                  crossOrigin="anonymous"
                  className="block h-[125px] w-[125px] object-contain"
                />
              ) : (
                <div className="flex h-[125px] w-[125px] items-center justify-center bg-slate-50 text-center text-[8px] text-slate-400">
                  QR CODE
                  <br />
                  NOT AVAILABLE
                </div>
              )}

            </div>

          </div>

          {/* SCAN MESSAGE */}

          <div className="px-5 pt-2 text-center">

            <p className="text-[8px] text-slate-500">
              Scan using your phone camera or QR scanner
            </p>

          </div>

          {/* HOLDER INFORMATION */}

          <div className="mx-5 mt-3 overflow-hidden rounded-lg border border-slate-200">

            <DetailRow
              label="Name"
              value={
                card.name || '-'
              }
            />

            <DetailRow
              label={
                isStudent
                  ? 'Student ID'
                  : 'Trainer ID'
              }
              value={
                idNumber || '-'
              }
            />

            <DetailRow
              label="Valid Till"
              value={fmtDate(
                card.validUntil
              )}
            />

          </div>

          {/* SECURITY MESSAGE */}

          <div className="mx-5 mt-3 flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2">

            <ShieldCheck
              size={14}
              className="shrink-0 text-[#B78A2E]"
            />

            <p className="text-[8px] leading-tight text-slate-500">
              This card is officially issued by the school.
              If found, please return it to the school administration.
            </p>

          </div>

          {/* BACK FOOTER */}

          <div className="mt-3 border-t border-slate-200 bg-slate-50 px-5 py-2.5">

            <p className="truncate text-center text-[7px] uppercase tracking-[0.12em] text-slate-400">
              {card.school?.address ||
                'School Campus'}
            </p>

          </div>

        </div>
      </div>


      {/* =====================================================
          ACTION BUTTONS
      ====================================================== */}

      <div className="flex flex-wrap justify-center gap-2 print:hidden">

        <Button
          size="sm"
          onClick={handleDownload}
          loading={downloading}
        >
          <Download size={14} />
          Download Front & Back
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={() => window.print()}
        >
          <Printer size={14} />
          Print
        </Button>

        {canRegenerate && (
          <Button
            variant="outline"
            size="sm"
            onClick={onRegenerate}
            loading={regenerating}
          >
            <RotateCw size={14} />
            Regenerate QR
          </Button>
        )}

      </div>

    </div>
  );
}


/* =========================================================
   INFO ROW
========================================================= */

function InfoRow({ label, value }) {
  return (
    <div className="mb-2">

      <p className="text-[8px] font-semibold uppercase tracking-wide text-slate-400">
        {label}
      </p>

      <p className="mt-0.5 truncate text-[10px] font-semibold text-slate-800">
        {value}
      </p>

    </div>
  );
}


/* =========================================================
   DETAIL ROW
========================================================= */

function DetailRow({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-3 py-1.5 last:border-b-0">

      <span className="text-[8px] font-medium text-slate-500">
        {label}
      </span>

      <span className="max-w-[200px] truncate text-right text-[8px] font-semibold text-slate-800">
        {value}
      </span>

    </div>
  );
}


/* =========================================================
   DATE BOX
========================================================= */

function DateBox({ icon, label, value }) {
  return (
    <div className="rounded-lg border border-slate-200 px-2.5 py-2">

      <div className="flex items-center gap-1 text-slate-400">

        {icon}

        <span className="text-[8px] font-semibold uppercase tracking-wide">
          {label}
        </span>

      </div>

      <p className="mt-1 text-[9px] font-semibold text-slate-700">
        {value}
      </p>

    </div>
  );
}
