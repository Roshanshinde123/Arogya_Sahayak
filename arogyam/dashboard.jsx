import React, { useState, useEffect } from "react";
import { MigrantWorker, HealthRecord, Vaccination } from "@/entities/all";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Activity, Shield, AlertTriangle, TrendingUp, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";

import StatsOverview from "../components/dashboard/StatsOverview";
import HealthTrends from "../components/dashboard/HealthTrends";
import RecentAlerts from "../components/dashboard/RecentAlerts";
import GeographicDistribution from "../components/dashboard/GeographicDistribution";

export default function Dashboard() {
  const [workers, setWorkers] = useState([]);
  const [healthRecords, setHealthRecords] = useState([]);
  const [vaccinations, setVaccinations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [workersData, recordsData, vaccinationsData] = await Promise.all([
        MigrantWorker.list('-created_date'),
        HealthRecord.list('-visit_date', 100),
        Vaccination.list('-vaccination_date', 100)
      ]);
      
      setWorkers(workersData);
      setHealthRecords(recordsData);
      setVaccinations(vaccinationsData);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getHealthStats = () => {
    const healthyWorkers = workers.filter(w => w.health_status === 'healthy').length;
    const underTreatment = workers.filter(w => w.health_status === 'under_treatment').length;
    const inQuarantine = workers.filter(w => w.health_status === 'quarantine').length;
    const highRisk = workers.filter(w => w.health_status === 'high_risk').length;

    return { healthyWorkers, underTreatment, inQuarantine, highRisk };
  };

  const getRecentInfectiousCases = () => {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    return healthRecords.filter(record => 
      record.infectious_disease && 
      new Date(record.visit_date) >= thirtyDaysAgo
    );
  };

  const stats = getHealthStats();
  const recentInfectiousCases = getRecentInfectiousCases();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-green-600 rounded-xl flex items-center justify-center">
              <Activity className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Health Surveillance Dashboard</h1>
              <p className="text-gray-600">Real-time monitoring of migrant worker health in Kerala</p>
            </div>
          </div>
          
          {recentInfectiousCases.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
              <div>
                <p className="font-medium text-amber-800">Health Alert</p>
                <p className="text-sm text-amber-700">
                  {recentInfectiousCases.length} infectious disease case(s) reported in the last 30 days
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Stats Overview */}
        <StatsOverview 
          stats={stats}
          totalWorkers={workers.length}
          totalRecords={healthRecords.length}
          isLoading={isLoading}
        />

        {/* Main Dashboard Grid */}
        <div className="grid lg:grid-cols-3 gap-8 mb-8">
          <div className="lg:col-span-2">
            <HealthTrends 
              healthRecords={healthRecords}
              workers={workers}
              isLoading={isLoading}
            />
          </div>
          
          <div>
            <RecentAlerts 
              infectiousCases={recentInfectiousCases}
              workers={workers}
              isLoading={isLoading}
            />
          </div>
        </div>

        {/* Geographic Distribution */}
        <GeographicDistribution 
          workers={workers}
          isLoading={isLoading}
        />

        {/* Quick Actions */}
        <Card className="mt-8 bg-gradient-to-r from-blue-600 to-green-600 text-white">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h3 className="text-xl font-bold mb-2">Support Sustainable Development Goals</h3>
                <p className="text-blue-100">
                  Our system contributes to SDG 3 (Good Health) and SDG 10 (Reduced Inequalities) 
                  by ensuring equitable healthcare access for all migrant workers.
                </p>
              </div>
              <div className="flex gap-2">
                <Badge variant="secondary" className="bg-white/20 text-white">
                  SDG 3: Good Health
                </Badge>
                <Badge variant="secondary" className="bg-white/20 text-white">
                  SDG 10: Reduced Inequalities
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}