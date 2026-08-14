import React, { useState, useEffect } from 'react';
import { schoolAPI } from '../api/axios';
import { FileText, Calendar, User, TrendingUp, AlertCircle, ShieldAlert } from 'lucide-react';

const SchoolDashboard = () => {
  const [reports, setReports] = useState([]);
  const [schoolName, setSchoolName] = useState(localStorage.getItem('username') || 'School Administrator');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const repRes = await schoolAPI.getReports();
      setReports(repRes.data);
      const profRes = await schoolAPI.getProfile();
      if (profRes.data && profRes.data.length > 0) {
        setSchoolName(profRes.data[0].school_name);
      }
    } catch (error) {
      console.error("Error fetching school data:", error);
    }
  };

  const getReportIcon = (type) => {
    switch(type) {
      case 'Academic': return <TrendingUp className="h-5 w-5 text-dashboard-neon-blue" />;
      case 'Behavioral': return <AlertCircle className="h-5 w-5 text-dashboard-neon-orange" />;
      default: return <ShieldAlert className="h-5 w-5 text-dashboard-neon-purple" />;
    }
  };

  return (
    <div className="space-y-8 animate-fade-in font-sans p-4 lg:p-8 max-w-7xl mx-auto">
      
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-dashboard-neon-blue/20 via-dashboard-neon-purple/20 to-transparent p-8 lg:p-12 rounded-[2rem] border border-white/10 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-dashboard-neon-blue/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
        <div className="relative z-10">
          <h1 className="text-4xl lg:text-5xl font-black text-white tracking-tight mb-2 capitalize">{schoolName}</h1>
          <p className="text-lg text-gray-300 font-medium max-w-2xl">Welcome to the SafeGuard AI School Administration Portal. Manage student connections and monitor academic progress.</p>
        </div>
      </div>

      <div className="flex items-center gap-3 mb-6 mt-12">
        <FileText className="h-6 w-6 text-dashboard-neon-blue" />
        <h2 className="text-2xl font-bold text-white tracking-tight">Recent Reports</h2>
      </div>
      
      {reports.length === 0 ? (
        <div className="bg-surface-800/50 rounded-[2rem] p-12 border border-white/5 flex flex-col items-center justify-center text-center">
          <div className="h-16 w-16 bg-surface-700 rounded-full flex items-center justify-center mb-4">
            <FileText className="h-8 w-8 text-gray-500" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">No Reports Yet</h3>
          <p className="text-gray-400">You haven't submitted any child reports. Use the Submit Report tab to create one.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {reports.map(report => (
            <div key={report.id} className="bg-dashboard-panel/40 backdrop-blur-md rounded-[1.5rem] p-6 border border-dashboard-border/50 shadow-lg hover:border-dashboard-neon-blue/30 transition-colors group">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-surface-700 flex items-center justify-center">
                    <User className="h-5 w-5 text-gray-300" />
                  </div>
                  <div>
                    <h3 className="text-white font-bold">{report.child_name || 'Unknown Student'}</h3>
                    <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                      <Calendar className="h-3 w-3" /> {new Date(report.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-900 border border-white/10 shadow-inner">
                  {getReportIcon(report.report_type)}
                  <span className="text-xs font-semibold text-gray-300">{report.report_type}</span>
                </div>
              </div>
              
              <h4 className="text-lg font-bold text-white mb-2 group-hover:text-dashboard-neon-blue transition-colors">{report.title}</h4>
              <p className="text-sm text-gray-400 line-clamp-3 leading-relaxed bg-surface-900/50 p-3 rounded-xl border border-white/5">{report.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SchoolDashboard;
