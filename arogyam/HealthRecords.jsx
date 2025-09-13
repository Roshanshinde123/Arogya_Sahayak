import React, { useState, useEffect, useMemo } from 'react';
import { HealthRecord, MigrantWorker } from '@/entities/all';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { FileText, Search, Printer, X } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import MedicalReport from '../components/health/MedicalReport';

const RecordCard = ({ record, worker, onPrint }) => {
  const getRecordTypeStyle = (type) => {
    switch (type) {
      case 'emergency': return 'bg-red-100 text-red-800';
      case 'treatment': return 'bg-orange-100 text-orange-800';
      case 'vaccination': return 'bg-blue-100 text-blue-800';
      case 'checkup': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex justify-between items-start">
          <div>
            <Badge className={`mb-2 ${getRecordTypeStyle(record.record_type)}`}>
              {record.record_type?.replace('_', ' ').toUpperCase()}
            </Badge>
            <h3 className="font-semibold text-lg">{worker?.full_name || 'Unknown Worker'}</h3>
            <p className="text-sm text-gray-500">Worker ID: {worker?.worker_id || 'N/A'}</p>
          </div>
          <p className="text-sm text-gray-600">{new Date(record.visit_date).toLocaleDateString()}</p>
        </div>
        <div className="mt-4 space-y-2 text-sm">
          {record.diagnosis && <p><strong>Diagnosis:</strong> {record.diagnosis}</p>}
          {record.treatment_given && <p><strong>Treatment:</strong> {record.treatment_given}</p>}
          <p className="text-gray-600"><strong>Provider:</strong> {record.healthcare_provider}</p>
        </div>
        <div className="flex justify-between items-center mt-4">
          <div className="flex gap-2">
            {record.infectious_disease && <Badge variant="destructive">Infectious</Badge>}
            {record.follow_up_required && <Badge variant="secondary">Follow-up</Badge>}
          </div>
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <Printer className="w-4 h-4 mr-2" />
                View Report
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl">
              <DialogHeader>
                <DialogTitle>Medical Report</DialogTitle>
              </DialogHeader>
              <MedicalReport record={record} worker={worker} />
            </DialogContent>
          </Dialog>
        </div>
      </CardContent>
    </Card>
  );
};

export default function HealthRecords() {
  const [records, setRecords] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [recordsData, workersData] = await Promise.all([
          HealthRecord.list('-visit_date'),
          MigrantWorker.list()
        ]);
        setRecords(recordsData);
        setWorkers(workersData);
      } catch (error) {
        console.error("Failed to fetch data:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const workersMap = useMemo(() => {
    return new Map(workers.map(w => [w.id, w]));
  }, [workers]);

  const filteredRecords = useMemo(() => {
    if (!searchTerm) return records;
    const lowercasedFilter = searchTerm.toLowerCase();
    return records.filter(record => {
      const worker = workersMap.get(record.worker_id);
      return (
        record.diagnosis?.toLowerCase().includes(lowercasedFilter) ||
        record.healthcare_provider?.toLowerCase().includes(lowercasedFilter) ||
        record.record_type?.toLowerCase().includes(lowercasedFilter) ||
        worker?.full_name.toLowerCase().includes(lowercasedFilter) ||
        worker?.worker_id.toLowerCase().includes(lowercasedFilter)
      );
    });
  }, [records, searchTerm, workersMap]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-green-600 rounded-xl flex items-center justify-center">
              <FileText className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Health Records</h1>
              <p className="text-gray-600">Browse and manage all medical records</p>
            </div>
          </div>
        </div>

        <Card className="mb-8">
          <CardContent className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                placeholder="Search by name, worker ID, diagnosis, provider..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
              {searchTerm && (
                <Button variant="ghost" size="icon" className="absolute right-2 top-1/2 -translate-y-1/2" onClick={() => setSearchTerm('')}>
                  <X className="w-5 h-5 text-gray-400" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {isLoading ? (
          <div className="text-center">Loading records...</div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRecords.map(record => (
              <RecordCard
                key={record.id}
                record={record}
                worker={workersMap.get(record.worker_id)}
              />
            ))}
          </div>
        )}
        {!isLoading && filteredRecords.length === 0 && (
          <div className="text-center py-16 text-gray-500">
            <FileText className="w-12 h-12 mx-auto mb-4" />
            <h3 className="text-xl font-semibold">No Records Found</h3>
            <p>Try adjusting your search term.</p>
          </div>
        )}
      </div>
    </div>
  );
}