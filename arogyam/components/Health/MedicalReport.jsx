
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Printer, Heart } from 'lucide-react';

// A simple QR Code component as we can't import a full library
const QRCode = ({ value }) => {
  const qrAPI = `https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(value)}`;
  return <img src={qrAPI} alt="QR Code" />;
};

const ReportToPrint = React.forwardRef(({ record, worker }, ref) => {
  const profileUrl = `${window.location.origin}/QRScanner?search=${worker?.worker_id}`;
  
  return (
    <div ref={ref} className="p-8 font-sans">
      <header className="flex justify-between items-center pb-4 border-b-2 border-gray-200 mb-8">
        <div className="flex items-center gap-3">
          <Heart className="w-10 h-10 text-blue-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-800">HealthTrack Kerala</h1>
            <p className="text-sm text-gray-500">Migrant Worker Medical Report</p>
          </div>
        </div>
        <div className="text-right">
          <p className="font-semibold">Report Date</p>
          <p className="text-gray-600">{new Date().toLocaleDateString()}</p>
        </div>
      </header>

      <main>
        <section className="mb-8">
          <h2 className="text-xl font-semibold border-b border-gray-300 pb-2 mb-4 text-gray-700">Patient Information</h2>
          <div className="grid grid-cols-3 gap-x-8 gap-y-4">
            <div><strong className="block text-gray-500">Full Name:</strong> {worker?.full_name || 'N/A'}</div>
            <div><strong className="block text-gray-500">Worker ID:</strong> {worker?.worker_id || 'N/A'}</div>
            <div><strong className="block text-gray-500">Age:</strong> {worker?.age || 'N/A'}</div>
            <div><strong className="block text-gray-500">Gender:</strong> {worker?.gender || 'N/A'}</div>
            <div><strong className="block text-gray-500">Phone:</strong> {worker?.phone_number || 'N/A'}</div>
            <div><strong className="block text-gray-500">Home State:</strong> {worker?.home_state || 'N/A'}</div>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold border-b border-gray-300 pb-2 mb-4 text-gray-700">Medical Record Details</h2>
          <div className="grid grid-cols-3 gap-x-8 gap-y-4">
            <div><strong className="block text-gray-500">Visit Date:</strong> {new Date(record.visit_date).toLocaleDateString()}</div>
            <div><strong className="block text-gray-500">Record Type:</strong> <span className="capitalize">{record.record_type?.replace('_', ' ')}</span></div>
            <div><strong className="block text-gray-500">Healthcare Provider:</strong> {record.healthcare_provider}</div>
            <div className="col-span-3"><strong className="block text-gray-500">Diagnosis:</strong> {record.diagnosis || 'Not specified'}</div>
            <div className="col-span-3"><strong className="block text-gray-500">Treatment Given:</strong> {record.treatment_given || 'Not specified'}</div>
            <div className="col-span-3"><strong className="block text-gray-500">Symptoms:</strong> {record.symptoms?.join(', ') || 'Not specified'}</div>
            <div className="col-span-3"><strong className="block text-gray-500">Notes:</strong> {record.notes || 'None'}</div>
          </div>
        </section>

        <section className="flex justify-between items-end">
          <div>
            <h3 className="font-semibold text-gray-700 mb-2">Important Notices:</h3>
            <div className="flex gap-4">
              {record.infectious_disease && <div className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm font-semibold">INFECTIOUS DISEASE</div>}
              {record.follow_up_required && <div className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-semibold">FOLLOW-UP REQUIRED</div>}
            </div>
          </div>
          <div className="text-center">
            <QRCode value={profileUrl} />
            <p className="text-xs text-gray-500 mt-1">Scan for worker profile</p>
          </div>
        </section>
      </main>
      
      <footer className="text-center text-xs text-gray-400 mt-12 pt-4 border-t">
        This is a system-generated report. Confidential.
      </footer>
    </div>
  );
});

export default function MedicalReport({ record, worker }) {
  const componentRef = React.useRef();

  return (
    <div>
       <style>{`
          @media print {
            body > * {
              display: none !important;
            }
            #report-print-area, #report-print-area * {
              display: block !important;
            }
            #report-print-area {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
              /* Ensure the content fits on a page */
              -webkit-print-color-adjust: exact; /* For WebKit browsers */
              color-adjust: exact; /* Standard */
            }
            /* Reset button and input styles for print */
            button, input, textarea, select {
              display: none !important;
            }
          }
        `}</style>
      <Card>
        <CardContent className="p-0">
          <div id="report-print-area">
             <ReportToPrint ref={componentRef} record={record} worker={worker} />
          </div>
        </CardContent>
      </Card>
      <div className="mt-4 flex justify-end">
        <Button onClick={() => window.print()}>
          <Printer className="w-4 h-4 mr-2" />
          Print Report
        </Button>
      </div>
    </div>
  );
}

