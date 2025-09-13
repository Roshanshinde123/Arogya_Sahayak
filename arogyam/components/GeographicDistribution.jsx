import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export default function GeographicDistribution({ workers, isLoading }) {
  const getLocationDistribution = () => {
    const locations = {};
    workers.forEach(worker => {
      const location = worker.work_location || 'Unknown';
      locations[location] = (locations[location] || 0) + 1;
    });
    
    return Object.entries(locations)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 8);
  };

  const getHomeStateDistribution = () => {
    const states = {};
    workers.forEach(worker => {
      const state = worker.home_state || 'Unknown';
      states[state] = (states[state] || 0) + 1;
    });
    
    return Object.entries(states)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 6);
  };

  const locationData = getLocationDistribution();
  const stateData = getHomeStateDistribution();

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array(4).fill(0).map((_, i) => (
              <Skeleton key={i} className="h-8 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="w-5 h-5 text-green-600" />
          Geographic Distribution
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-2 gap-8">
          {/* Work Locations in Kerala */}
          <div>
            <h4 className="font-semibold mb-4 flex items-center gap-2">
              <Users className="w-4 h-4" />
              Work Locations in Kerala
            </h4>
            <div className="space-y-3">
              {locationData.map(([location, count], index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-green-50 hover:bg-green-100 transition-colors">
                  <span className="font-medium text-green-800">{location}</span>
                  <Badge variant="outline" className="bg-white">
                    {count} workers
                  </Badge>
                </div>
              ))}
            </div>
          </div>

          {/* Home States */}
          <div>
            <h4 className="font-semibold mb-4 flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              Origin States
            </h4>
            <div className="space-y-3">
              {stateData.map(([state, count], index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-blue-50 hover:bg-blue-100 transition-colors">
                  <span className="font-medium text-blue-800">{state}</span>
                  <Badge variant="outline" className="bg-white">
                    {count} workers
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="mt-8 p-4 bg-gradient-to-r from-blue-100 to-green-100 rounded-lg">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-blue-800">{locationData.length}</p>
              <p className="text-sm text-blue-600">Work Locations</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-green-800">{stateData.length}</p>
              <p className="text-sm text-green-600">Origin States</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-purple-800">{workers.length}</p>
              <p className="text-sm text-purple-600">Total Workers</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-orange-800">
                {Math.round((workers.filter(w => w.health_status === 'healthy').length / workers.length) * 100) || 0}%
              </p>
              <p className="text-sm text-orange-600">Healthy Rate</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}