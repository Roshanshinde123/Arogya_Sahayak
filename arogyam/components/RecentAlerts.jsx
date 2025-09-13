import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle, Clock, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";

export default function RecentAlerts({ infectiousCases, workers, isLoading }) {
  const getWorkerDetails = (workerId) => {
    return workers.find(worker => worker.id === workerId || worker.worker_id === workerId);
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-32" />
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {Array(3).fill(0).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-fit">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-amber-600" />
          Health Alerts
        </CardTitle>
      </CardHeader>
      <CardContent>
        {infectiousCases.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-8 h-8 text-green-600" />
            </div>
            <h4 className="font-semibold text-green-800 mb-2">No Active Alerts</h4>
            <p className="text-sm text-green-600">
              No infectious disease cases in the last 30 days
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {infectiousCases.slice(0, 5).map((case_, index) => {
              const worker = getWorkerDetails(case_.worker_id);
              
              return (
                <div key={index} className="border border-amber-200 rounded-lg p-4 bg-amber-50">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h5 className="font-semibold text-amber-800">
                        {worker?.full_name || 'Unknown Worker'}
                      </h5>
                      <p className="text-sm text-amber-700 capitalize">
                        {case_.diagnosis || 'Infectious Disease'}
                      </p>
                    </div>
                    <Badge variant="destructive" className="text-xs">
                      Infectious
                    </Badge>
                  </div>
                  
                  <div className="flex items-center gap-4 text-xs text-amber-600">
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {format(new Date(case_.visit_date), 'MMM d, yyyy')}
                    </div>
                    {worker?.work_location && (
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {worker.work_location}
                      </div>
                    )}
                  </div>
                  
                  {case_.quarantine_required && (
                    <div className="mt-2">
                      <Badge variant="destructive" className="text-xs">
                        Quarantine Required
                      </Badge>
                    </div>
                  )}
                </div>
              );
            })}
            
            {infectiousCases.length > 5 && (
              <div className="text-center pt-2">
                <p className="text-sm text-amber-600">
                  +{infectiousCases.length - 5} more alerts
                </p>
              </div>
            )}
          </div>
        )}

        {/* Prevention Guidelines */}
        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <h4 className="font-semibold text-blue-800 mb-2">Prevention Guidelines</h4>
          <ul className="text-sm text-blue-700 space-y-1">
            <li>• Regular health screenings</li>
            <li>• Maintain vaccination schedules</li>
            <li>• Follow quarantine protocols</li>
            <li>• Report symptoms immediately</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}