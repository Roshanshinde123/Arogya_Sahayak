
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, Calendar } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { format, subDays, eachDayOfInterval } from "date-fns";

export default function HealthTrends({ healthRecords, workers, isLoading }) {
  const getLast7DaysData = () => {
    const today = new Date();
    const sevenDaysAgo = subDays(today, 6); // Changed from 7 to 6 to include today and the past 6 days (7 days total)
    
    const days = eachDayOfInterval({ start: sevenDaysAgo, end: today }).reverse(); // Added .reverse() to show most recent days first
    
    return days.map(day => {
      const formattedDayString = format(day, 'yyyy-MM-dd'); // Format the current day
      const dayRecords = healthRecords.filter(record => 
        // Changed filtering to directly compare record.visit_date with the formatted day string
        record.visit_date === formattedDayString 
      );
      
      const infectiousCount = dayRecords.filter(record => record.infectious_disease).length;
      
      return {
        date: format(day, 'MMM d'),
        totalRecords: dayRecords.length,
        infectiousCases: infectiousCount
      };
    });
  };

  const getTopConditions = () => {
    const conditions = {};
    healthRecords.forEach(record => {
      if (record.diagnosis) {
        conditions[record.diagnosis] = (conditions[record.diagnosis] || 0) + 1;
      }
    });
    
    return Object.entries(conditions)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5);
  };

  const trendData = getLast7DaysData();
  const topConditions = getTopConditions();

  if (isLoading) {
    return (
      <Card className="h-96">
        <CardHeader>
          <Skeleton className="h-6 w-48" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array(5).fill(0).map((_, i) => (
              <Skeleton key={i} className="h-8 w-full" />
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
          <TrendingUp className="w-5 h-5 text-blue-600" />
          Health Trends & Analysis
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 7-Day Trend */}
        <div>
          <h4 className="font-semibold mb-3 flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            Last 7 Days Activity
          </h4>
          <div className="space-y-2">
            {trendData.map((day, index) => (
              <div key={index} className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50">
                <span className="text-sm font-medium">{day.date}</span>
                <div className="flex items-center gap-3">
                  <Badge variant="outline">
                    {day.totalRecords} records
                  </Badge>
                  {day.infectiousCases > 0 && (
                    <Badge variant="destructive">
                      {day.infectiousCases} infectious
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Conditions */}
        {topConditions.length > 0 && (
          <div>
            <h4 className="font-semibold mb-3">Most Common Conditions</h4>
            <div className="space-y-2">
              {topConditions.map(([condition, count], index) => (
                <div key={index} className="flex items-center justify-between p-2 rounded-lg bg-gray-50">
                  <span className="text-sm font-medium capitalize">
                    {condition.toLowerCase().replace(/_/g, ' ')}
                  </span>
                  <Badge variant="secondary">{count} cases</Badge>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Health Coverage Stats */}
        <div className="bg-blue-50 p-4 rounded-lg">
          <h4 className="font-semibold text-blue-800 mb-2">Health Coverage</h4>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-blue-600">Total Checkups</p>
              <p className="text-xl font-bold text-blue-800">
                {healthRecords.filter(r => r.record_type === 'checkup').length}
              </p>
            </div>
            <div>
              <p className="text-blue-600">Screenings</p>
              <p className="text-xl font-bold text-blue-800">
                {healthRecords.filter(r => r.record_type === 'screening').length}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
