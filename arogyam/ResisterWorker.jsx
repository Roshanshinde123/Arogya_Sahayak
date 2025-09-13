
import React, { useState, useRef } from "react";
import { MigrantWorker } from "@/entities/all";
import { UploadFile } from "@/integrations/Core";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { UserPlus, Camera, Upload, QrCode, CheckCircle, Printer } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";

const QRCodeCard = React.forwardRef(({ worker }, ref) => {
  if (!worker) return null;
  const profileUrl = `${window.location.origin}/QRScanner?search=${worker?.worker_id}`;
  const qrAPI = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(profileUrl)}`;
  
  return (
    <div ref={ref} className="p-6 border rounded-lg text-center font-sans bg-white">
      <h3 className="text-lg font-bold text-gray-800">HealthTrack ID Card</h3>
      <p className="text-sm text-gray-500 mb-4">Migrant Worker Health Monitoring</p>
      <img src={qrAPI} alt="Worker QR Code" className="mx-auto my-4 border-4 border-gray-200 rounded-lg" />
      <h4 className="text-xl font-semibold text-gray-900">{worker.full_name}</h4>
      <p className="text-gray-600">ID: {worker.worker_id}</p>
    </div>
  );
});

export default function RegisterWorker() {
  const [workerData, setWorkerData] = useState({
    worker_id: `MW${Date.now()}`,
    full_name: '',
    age: '',
    gender: '',
    phone_number: '',
    emergency_contact: '',
    home_state: '',
    home_district: '',
    current_address: '',
    work_location: '',
    employer: '',
    occupation: '',
    arrival_date: '',
    languages_spoken: [],
    health_status: 'healthy'
  });

  const [photoFile, setPhotoFile] = useState(null);
  const [idDocumentFile, setIdDocumentFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [error, setError] = useState('');
  const [registeredWorker, setRegisteredWorker] = useState(null);

  const qrCardRef = useRef();
  
  const occupations = [
    'construction', 'agriculture', 'domestic_work', 
    'manufacturing', 'hospitality', 'transportation', 'other'
  ];

  const languages = [
    'Hindi', 'Bengali', 'Tamil', 'Telugu', 'Marathi', 
    'Gujarati', 'Kannada', 'Malayalam', 'Punjabi', 'Urdu'
  ];

  const indianStates = [
    'Uttar Pradesh', 'Bihar', 'West Bengal', 'Madhya Pradesh', 'Rajasthan',
    'Tamil Nadu', 'Karnataka', 'Gujarat', 'Andhra Pradesh', 'Odisha',
    'Maharashtra', 'Haryana', 'Punjab', 'Assam', 'Jharkhand'
  ];

  const handleInputChange = (field, value) => {
    setWorkerData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleLanguageToggle = (language) => {
    setWorkerData(prev => ({
      ...prev,
      languages_spoken: prev.languages_spoken.includes(language)
        ? prev.languages_spoken.filter(l => l !== language)
        : [...prev.languages_spoken, language]
    }));
  };

  const handleFileChange = (file, type) => {
    if (type === 'photo') {
      setPhotoFile(file);
    } else if (type === 'id_document') {
      setIdDocumentFile(file);
    }
  };

  const generateQRCode = (workerId) => {
    return `WORKER_${workerId}_${Date.now()}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      let photoUrl = '';
      let idDocumentUrl = '';

      // Upload files if provided
      if (photoFile) {
        const photoResult = await UploadFile({ file: photoFile });
        photoUrl = photoResult.file_url;
      }

      if (idDocumentFile) {
        const idResult = await UploadFile({ file: idDocumentFile });
        idDocumentUrl = idResult.file_url;
      }

      // Generate QR code
      const qrCode = generateQRCode(workerData.worker_id);

      // Create worker record
      const finalWorkerData = {
        ...workerData,
        age: parseInt(workerData.age),
        photo_url: photoUrl,
        id_document_url: idDocumentUrl,
        qr_code: qrCode
      };

      await MigrantWorker.create(finalWorkerData);
      
      setRegisteredWorker(finalWorkerData);
      setSubmitSuccess(true);
      
      // Reset form after a longer delay to allow printing
      setTimeout(() => {
        setWorkerData({
          worker_id: `MW${Date.now()}`,
          full_name: '',
          age: '',
          gender: '',
          phone_number: '',
          emergency_contact: '',
          home_state: '',
          home_district: '',
          current_address: '',
          work_location: '',
          employer: '',
          occupation: '',
          arrival_date: '',
          languages_spoken: [],
          health_status: 'healthy'
        });
        setPhotoFile(null);
        setIdDocumentFile(null);
        setSubmitSuccess(false);
        setRegisteredWorker(null);
      }, 15000);

    } catch (error) {
      setError('Failed to register worker. Please try again.');
      console.error('Registration error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitSuccess && registeredWorker) {
    const profileUrl = `${window.location.origin}/QRScanner?search=${registeredWorker.worker_id}`;
    const qrAPI = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(profileUrl)}`;

    return (
      <>
        <style>{`
          @media print {
            body > * {
              display: none !important;
            }
            #print-area, #print-area * {
              display: block !important;
            }
            #print-area {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
            }
          }
        `}</style>
        <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 p-4 md:p-8 flex items-center justify-center">
          <Card className="w-full max-w-lg">
            <CardContent className="p-8 text-center">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-12 h-12 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-green-800 mb-2">Registration Successful!</h2>
              <p className="text-gray-600 mb-6">
                Worker <span className="font-semibold">{registeredWorker.full_name}</span> has been registered.
              </p>

              <div className="mb-6 p-4 border rounded-xl bg-gray-50">
                <img src={qrAPI} alt="Worker QR Code" className="mx-auto border-4 border-white rounded-lg shadow-md" />
                <p className="mt-3 font-semibold text-gray-800">ID: {registeredWorker.worker_id}</p>
                <p className="text-sm text-gray-500">Scan this code for quick profile access.</p>
              </div>
              
              <div className="flex justify-center gap-4">
                <Button 
                  onClick={() => window.print()}
                  className="bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700"
                >
                  <Printer className="w-4 h-4 mr-2" />
                  Print ID Card
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
        <div id="print-area" className="hidden">
          <QRCodeCard ref={qrCardRef} worker={registeredWorker} />
        </div>
      </>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-green-600 rounded-xl flex items-center justify-center">
              <UserPlus className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Register New Migrant Worker</h1>
              <p className="text-gray-600">Add a new worker to the health monitoring system</p>
            </div>
          </div>
          
          <Badge variant="outline" className="bg-blue-50 text-blue-700">
            Worker ID: {workerData.worker_id}
          </Badge>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Personal Information */}
          <Card>
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="full_name">Full Name *</Label>
                  <Input
                    id="full_name"
                    value={workerData.full_name}
                    onChange={(e) => handleInputChange('full_name', e.target.value)}
                    placeholder="Enter full name"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="age">Age *</Label>
                  <Input
                    id="age"
                    type="number"
                    min="18"
                    max="70"
                    value={workerData.age}
                    onChange={(e) => handleInputChange('age', e.target.value)}
                    placeholder="Enter age"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gender">Gender *</Label>
                  <Select onValueChange={(value) => handleInputChange('gender', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone_number">Phone Number *</Label>
                  <Input
                    id="phone_number"
                    value={workerData.phone_number}
                    onChange={(e) => handleInputChange('phone_number', e.target.value)}
                    placeholder="Enter phone number"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="emergency_contact">Emergency Contact</Label>
                <Input
                  id="emergency_contact"
                  value={workerData.emergency_contact}
                  onChange={(e) => handleInputChange('emergency_contact', e.target.value)}
                  placeholder="Emergency contact number"
                />
              </div>
            </CardContent>
          </Card>

          {/* Location Information */}
          <Card>
            <CardHeader>
              <CardTitle>Location Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="home_state">Home State *</Label>
                  <Select onValueChange={(value) => handleInputChange('home_state', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select home state" />
                    </SelectTrigger>
                    <SelectContent>
                      {indianStates.map((state) => (
                        <SelectItem key={state} value={state}>{state}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="home_district">Home District</Label>
                  <Input
                    id="home_district"
                    value={workerData.home_district}
                    onChange={(e) => handleInputChange('home_district', e.target.value)}
                    placeholder="Enter home district"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="current_address">Current Address in Kerala</Label>
                <Textarea
                  id="current_address"
                  value={workerData.current_address}
                  onChange={(e) => handleInputChange('current_address', e.target.value)}
                  placeholder="Enter current address"
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="work_location">Work Location</Label>
                <Input
                  id="work_location"
                  value={workerData.work_location}
                  onChange={(e) => handleInputChange('work_location', e.target.value)}
                  placeholder="Primary work location"
                />
              </div>
            </CardContent>
          </Card>

          {/* Work Information */}
          <Card>
            <CardHeader>
              <CardTitle>Work Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="employer">Employer</Label>
                  <Input
                    id="employer"
                    value={workerData.employer}
                    onChange={(e) => handleInputChange('employer', e.target.value)}
                    placeholder="Employer name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="occupation">Occupation *</Label>
                  <Select onValueChange={(value) => handleInputChange('occupation', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select occupation" />
                    </SelectTrigger>
                    <SelectContent>
                      {occupations.map((occupation) => (
                        <SelectItem key={occupation} value={occupation}>
                          {occupation.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="arrival_date">Arrival Date in Kerala</Label>
                <Input
                  id="arrival_date"
                  type="date"
                  value={workerData.arrival_date}
                  onChange={(e) => handleInputChange('arrival_date', e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Languages */}
          <Card>
            <CardHeader>
              <CardTitle>Languages Spoken</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {languages.map((language) => (
                  <div key={language} className="flex items-center space-x-2">
                    <Checkbox
                      id={language}
                      checked={workerData.languages_spoken.includes(language)}
                      onCheckedChange={() => handleLanguageToggle(language)}
                    />
                    <Label htmlFor={language}>{language}</Label>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Documents */}
          <Card>
            <CardHeader>
              <CardTitle>Documents & Photo</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Profile Photo</Label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-blue-400 transition-colors">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileChange(e.target.files[0], 'photo')}
                      className="hidden"
                      id="photo-upload"
                    />
                    <label htmlFor="photo-upload" className="cursor-pointer">
                      <Camera className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-600">
                        {photoFile ? photoFile.name : 'Click to upload photo'}
                      </p>
                    </label>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Identity Document</Label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-blue-400 transition-colors">
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={(e) => handleFileChange(e.target.files[0], 'id_document')}
                      className="hidden"
                      id="id-upload"
                    />
                    <label htmlFor="id-upload" className="cursor-pointer">
                      <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-600">
                        {idDocumentFile ? idDocumentFile.name : 'Click to upload ID document'}
                      </p>
                    </label>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Submit Button */}
          <div className="flex justify-end">
            <Button 
              type="submit" 
              size="lg" 
              disabled={isSubmitting}
              className="bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Registering...
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4 mr-2" />
                  Register Worker
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
