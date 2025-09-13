import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Activity, Shield, FileText, TrendingUp } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

export default function StatsOverview({ stats, totalWorkers, totalRecords, isLoading }) {
  const statCards = [
    {
      title: "Total Workers",
      value: totalWorkers,
      icon: Users,
      color: "bg-blue-500",
      description: "Registered migrant workers"
    },
    {
      title: "Health Records",
      value: totalRecords,
      icon: FileText,
      color: "bg-green-500",
      description: "Total medical records"
    },
    {
      title: "Healthy Workers",
      value: stats.healthyWorkers,
      icon: Activity,
      color: "bg-emerald-500",
      description: "Currently healthy"
    },
    {
      title: "Under Treatment",
      value: stats.underTreatment,
      icon: Shield,
      color: "bg-orange-500",
      description: "Receiving medical care"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {statCards.map((stat, index) => (
        <Card key={index} className="relative overflow-hidden hover:shadow-lg transition-all duration-300">
          <div className={`absolute top-0 right-0 w-32 h-32 transform translate-x-8 -translate-y-8 ${stat.color} rounded-full opacity-10`} />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              {stat.title}
            </CardTitle>
            <div className={`p-2 rounded-lg ${stat.color} bg-opacity-20`}>
              <stat.icon className={`w-5 h-5 ${stat.color.replace('bg-', 'text-')}`} />
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-8 w-16" />
                <Skeleton className="h-4 w-24" />
              </div>
            ) : (
              <div>
                <div className="text-3xl font-bold text-gray-900 mb-1">
                  {stat.value.toLocaleString()}
                </div>
                <p className="text-sm text-gray-500">{stat.description}</p>
              </div>
            )}
          </CardContent>
        </Card>
      ))}

      {/* Health Status Alert Cards */}
      {(stats.inQuarantine > 0 || stats.highRisk > 0) && (
        <Card className="md:col-span-2 lg:col-span-4 border-amber-200 bg-amber-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-semibold text-amber-800">Health Alerts</h4>
                <p className="text-sm text-amber-700">Workers requiring special attention</p>
              </div>
              <div className="flex gap-3">
                {stats.inQuarantine > 0 && (
                  <Badge variant="destructive">
                    {stats.inQuarantine} in Quarantine
                  </Badge>
                )}
                {stats.highRisk > 0 && (
                  <Badge variant="secondary" className="bg-orange-100 text-orange-800">
                    {stats.highRisk} High Risk
                  </Badge>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}