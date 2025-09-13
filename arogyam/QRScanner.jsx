
import React, { useState, useRef, useEffect } from "react";
import { MigrantWorker, HealthRecord } from "@/entities/all";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { QrCode, Camera, User, Search, Phone, MapPin, Briefcase, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function QRScanner() {
  const [scannedData, setScannedData] = useState('');
  const [worker, setWorker] = useState(null);
  const [recentRecords, setRecentRecords] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showCamera, setShowCamera] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  // Check URL parameters on component mount
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const searchParam = urlParams.get('search');
    if (searchParam) {
      setScannedData(searchParam);
      // Handle the search directly here instead of calling handleSearch
      const performInitialSearch = async () => {
        setIsLoading(true);
        setError('');
        setWorker(null);
        setRecentRecords([]);

        try {
          // Search by QR code first
          let workers = await MigrantWorker.filter({ qr_code: searchParam.trim() });
          
          // If not found by QR code, try searching by worker ID
          if (workers.length === 0) {
            workers = await MigrantWorker.filter({ worker_id: searchParam.trim() });
          }

          // If still not found, try searching by name (partial match)
          if (workers.length === 0) {
            const allWorkers = await MigrantWorker.list();
            workers = allWorkers.filter(w => 
              w.full_name?.toLowerCase().includes(searchParam.trim().toLowerCase())
            );
          }

          if (workers.length === 0) {
            setError('Worker not found. Please check the QR code, Worker ID, or try searching by name.');
            return;
          }

          const foundWorker = workers[0];
          setWorker(foundWorker);

          // Load recent health records for this worker
          const records = await HealthRecord.filter(
            { worker_id: foundWorker.id },
            '-visit_date',
            5
          );
          setRecentRecords(records);

        } catch (error) {
          setError('Failed to search for worker. Please try again.');
          console.error('Search error:', error);
        } finally {
          setIsLoading(false);
        }
      };
      
      performInitialSearch();
    }
  }, []); // Empty dependency array is now correct

  const startCamera = async () => {
    setCameraError('');
    try {
      // Request camera permission with back camera preference
      const constraints = {
        video: {
          facingMode: { ideal: 'environment' }, // Back camera preferred
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setShowCamera(true);
    } catch (err) {
      console.error('Camera access error:', err);
      setCameraError('Unable to access camera. Please check permissions and try again, or enter the QR code manually.');
      setError('Camera access denied. Please enter QR code or Worker ID manually.');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setShowCamera(false);
    setCameraError('');
  };

  const handleSearch = async (qrCode) => {
    if (!qrCode.trim()) return;
    
    setIsLoading(true);
    setError('');
    setWorker(null);
    setRecentRecords([]);

    try {
      // Search by QR code first
      let workers = await MigrantWorker.filter({ qr_code: qrCode.trim() });
      
      // If not found by QR code, try searching by worker ID
      if (workers.length === 0) {
        workers = await MigrantWorker.filter({ worker_id: qrCode.trim() });
      }

      // If still not found, try searching by name (partial match)
      if (workers.length === 0) {
        const allWorkers = await MigrantWorker.list();
        workers = allWorkers.filter(w => 
          w.full_name?.toLowerCase().includes(qrCode.trim().toLowerCase())
        );
      }

      if (workers.length === 0) {
        setError('Worker not found. Please check the QR code, Worker ID, or try searching by name.');
        return;
      }

      const foundWorker = workers[0];
      setWorker(foundWorker);

      // Load recent health records for this worker
      const records = await HealthRecord.filter(
        { worker_id: foundWorker.id },
        '-visit_date',
        5
      );
      setRecentRecords(records);

      // Stop camera after successful scan
      if (showCamera) {
        stopCamera();
      }

    } catch (error) {
      setError('Failed to search for worker. Please try again.');
      console.error('Search error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getHealthStatusColor = (status) => {
    const colors = {
      healthy: 'bg-green-100 text-green-800',
      under_treatment: 'bg-orange-100 text-orange-800',
      quarantine: 'bg-red-100 text-red-800',
      high_risk: 'bg-yellow-100 text-yellow-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  // Cleanup camera on component unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-green-600 rounded-xl flex items-center justify-center">
              <QrCode className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">QR Code Scanner</h1>
              <p className="text-gray-600">Scan worker QR codes for quick health record access</p>
            </div>
          </div>
        </div>

        {/* Scanner Interface */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Scan or Enter QR Code</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Search Input */}
            <div className="flex gap-4">
              <div className="flex-1">
                <Input
                  placeholder="Enter QR code, Worker ID, or worker name"
                  value={scannedData}
                  onChange={(e) => setScannedData(e.target.value)}
                  className="text-lg"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleSearch(scannedData);
                    }
                  }}
                />
              </div>
              <Button 
                onClick={() => handleSearch(scannedData)}
                disabled={isLoading || !scannedData.trim()}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Search className="w-4 h-4 mr-2" />
                {isLoading ? 'Searching...' : 'Search'}
              </Button>
            </div>

            {/* Camera Controls */}
            <div className="flex justify-center gap-4">
              <Button
                variant={showCamera ? "destructive" : "outline"}
                onClick={showCamera ? stopCamera : startCamera}
                className="flex items-center gap-2"
              >
                {showCamera ? <X className="w-4 h-4" /> : <Camera className="w-4 h-4" />}
                {showCamera ? 'Stop Camera' : 'Use Camera Scanner'}
              </Button>
            </div>

            {/* Camera Error Alert */}
            {cameraError && (
              <Alert>
                <AlertDescription className="text-amber-600">
                  {cameraError}
                </AlertDescription>
              </Alert>
            )}

            {/* Camera View */}
            {showCamera && (
              <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="absolute inset-0 w-full h-full object-cover"
                />
                {/* Camera overlay */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-64 h-64 border-2 border-white border-dashed rounded-lg flex items-center justify-center">
                    <div className="text-white text-center">
                      <QrCode className="w-12 h-12 mx-auto mb-2" />
                      <p className="text-sm">Position QR code here</p>
                      <p className="text-xs mt-2">Or manually enter the code above</p>
                    </div>
                  </div>
                </div>
                
                {/* Camera instructions */}
                <div className="absolute bottom-4 left-4 right-4">
                  <div className="bg-black bg-opacity-70 text-white p-3 rounded-lg text-center text-sm">
                    <p>📱 Point camera at QR code or manually type the Worker ID above</p>
                  </div>
                </div>
              </div>
            )}

            {/* Instructions */}
            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="font-semibold text-blue-800 mb-2">How to use:</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• Scan the QR code on worker's ID card using camera</li>
                <li>• Or manually enter the Worker ID (e.g., MW1234567890)</li>
                <li>• You can also search by worker name</li>
                <li>• Make sure camera has proper lighting for best results</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Worker Information */}
        {worker && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Worker Profile
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-start gap-6">
                  {worker.photo_url && (
                    <div className="w-24 h-24 rounded-xl overflow-hidden bg-gray-200">
                      <img
                        src={worker.photo_url}
                        alt={worker.full_name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  
                  <div className="flex-1 space-y-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-2xl font-bold text-gray-900">{worker.full_name}</h3>
                        <p className="text-gray-600">ID: {worker.worker_id}</p>
                      </div>
                      <Badge className={getHealthStatusColor(worker.health_status)}>
                        {worker.health_status?.replace('_', ' ').toUpperCase()}
                      </Badge>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="flex items-center gap-2 text-gray-600">
                        <User className="w-4 h-4" />
                        <span>{worker.age} years, {worker.gender}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <Phone className="w-4 h-4" />
                        <span>{worker.phone_number}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <MapPin className="w-4 h-4" />
                        <span>{worker.work_location}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <Briefcase className="w-4 h-4" />
                        <span>{worker.occupation?.replace('_', ' ')}</span>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm text-gray-500">Origin: {worker.home_state}</p>
                      <p className="text-sm text-gray-500">Employer: {worker.employer}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recent Health Records */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Health Records</CardTitle>
              </CardHeader>
              <CardContent>
                {recentRecords.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <p>No health records found for this worker.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {recentRecords.map((record, index) => (
                      <div key={index} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h4 className="font-semibold capitalize">
                              {record.record_type?.replace('_', ' ')}
                            </h4>
                            <p className="text-sm text-gray-600">
                              {new Date(record.visit_date).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            {record.infectious_disease && (
                              <Badge variant="destructive">Infectious</Badge>
                            )}
                            {record.follow_up_required && (
                              <Badge variant="secondary">Follow-up Required</Badge>
                            )}
                          </div>
                        </div>
                        
                        {record.diagnosis && (
                          <p className="text-sm"><strong>Diagnosis:</strong> {record.diagnosis}</p>
                        )}
                        {record.treatment_given && (
                          <p className="text-sm"><strong>Treatment:</strong> {record.treatment_given}</p>
                        )}
                        <p className="text-sm text-gray-600">
                          <strong>Provider:</strong> {record.healthcare_provider}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
