import React, { useState, useEffect } from 'react';
import { restrictionsAPI } from '../api/axios';
import { Bell, GraduationCap, Info, Calendar, User } from 'lucide-react';

const SchoolUpdates = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const response = await restrictionsAPI.getReports();
        setReports(response.data);
      } catch (error) {
        console.error("Error fetching school reports:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-400">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-blue-500/10 rounded-xl">
          <Bell className="w-8 h-8 text-blue-400" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-white">School Updates</h1>
          <p className="text-gray-400">Academic and behavioral reports from linked schools</p>
        </div>
      </div>

      {reports.length === 0 ? (
        <div className="bg-surface-800 rounded-2xl p-12 border border-surface-700 text-center">
          <GraduationCap className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-medium text-white mb-2">No Updates Yet</h3>
          <p className="text-gray-400 max-w-md mx-auto">
            Reports submitted by your children's schools will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {reports.map((report) => (
            <div 
              key={report.id} 
              className="bg-surface-800 rounded-2xl p-6 border border-surface-700 shadow-xl hover:border-surface-600 transition-all group"
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      report.report_type === 'Academic' 
                        ? 'bg-blue-500/10 text-blue-400' 
                        : report.report_type === 'Behavioral'
                        ? 'bg-orange-500/10 text-orange-400'
                        : 'bg-surface-700 text-gray-400'
                    }`}>
                      {report.report_type}
                    </span>
                    <h2 className="text-xl font-bold text-white group-hover:text-primary-400 transition-colors">
                      {report.title}
                    </h2>
                  </div>
                  <div className="flex flex-wrap gap-4 text-sm text-gray-400">
                    <div className="flex items-center gap-1.5">
                      <User className="w-4 h-4" />
                      <span className="text-white font-medium">{report.child_name}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <GraduationCap className="w-4 h-4" />
                      <span>{report.school_name}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-4 h-4" />
                      <span>{new Date(report.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-surface-900/50 rounded-xl p-5 text-gray-300 leading-relaxed border border-surface-700/50">
                <div className="flex gap-3">
                  <Info className="w-5 h-5 text-gray-500 shrink-0 mt-0.5" />
                  <p className="whitespace-pre-wrap">{report.content}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SchoolUpdates;
