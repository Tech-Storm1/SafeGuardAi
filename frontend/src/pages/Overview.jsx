import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Shield, Clock, Moon, Sun, MapPin, Lock, User, ChevronRight, Activity, AppWindow, Globe, Key, AlertTriangle, ShieldAlert, BookOpen } from 'lucide-react';
import { restrictionsAPI, schoolAPI } from '../api/axios';

const Overview = () => {
  const [children, setChildren] = useState([]);
  const [activeChildId, setActiveChildId] = useState(null);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [stats, setStats] = useState({ total: 0, websites: 0, keywords: 0, apps: 0 });
  const [logs, setLogs] = useState([]);
  const [reports, setReports] = useState([]);
  const [learningProgress, setLearningProgress] = useState([]);
  const [marks, setMarks] = useState([]);
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [allLogs, setAllLogs] = useState([]);
  const [chartRange, setChartRange] = useState('Month');

  // Fetch logic preserved
  useEffect(() => {
    const fetchData = async () => {
      try {
        const childrenRes = await restrictionsAPI.getChildren();
        setChildren(childrenRes.data);
        if (childrenRes.data.length > 0 && !activeChildId) {
          setActiveChildId(childrenRes.data[0].id);
        }

        const [kwRes, appRes, logRes, repRes, progRes, marksRes] = await Promise.all([
          restrictionsAPI.getKeywords(),
          restrictionsAPI.getApps(),
          restrictionsAPI.getLogs(),
          schoolAPI.getReports(),
          restrictionsAPI.getLearningProgress(),
          restrictionsAPI.getMarks()
        ]);

        const keywords = kwRes.data;
        const apps = appRes.data;

        const filteredKw = activeChildId ? keywords.filter(k => k.child === activeChildId || k.child?.id === activeChildId) : keywords;
        const filteredApps = activeChildId ? apps.filter(a => a.child === activeChildId || a.child?.id === activeChildId) : apps;
        const filteredLogs = activeChildId ? logRes.data.filter(l => l.child === activeChildId || l.child?.id === activeChildId) : logRes.data;
        const filteredReports = activeChildId ? repRes.data.filter(r => r.child === activeChildId || r.child?.id === activeChildId) : repRes.data;
        const filteredProg = activeChildId ? progRes.data.filter(p => p.child === activeChildId || p.child?.id === activeChildId) : progRes.data;
        const filteredMarks = activeChildId ? marksRes.data.filter(m => m.child === activeChildId || m.child?.id === activeChildId) : marksRes.data;

        const websitesCount = filteredKw.filter(k => k.keyword.includes('.')).length;

        setStats({
          total: filteredKw.length + filteredApps.length,
          websites: websitesCount,
          keywords: filteredKw.length - websitesCount,
          apps: filteredApps.length
        });

        setLogs(filteredLogs.slice(0, 5));
        setAllLogs(filteredLogs);
        setReports(filteredReports);
        setLearningProgress(filteredProg);
        setMarks(filteredMarks);
      } catch (err) {
        console.error("Failed to load overview data", err);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, [activeChildId]);

  // Generate realistic mock data for presentation purposes so the dashboard looks full
  const mockLogs = useMemo(() => {
    if (!activeChildId) return [];
    const logs = [];
    const now = new Date().getTime();
    const actions = ['SYSTEM_LOCKED', 'APP_CLOSED', 'WARNING'];
    let seed = String(activeChildId).charCodeAt(0) || 1;
    const random = () => {
      const x = Math.sin(seed++) * 10000;
      return x - Math.floor(x);
    };

    for(let i=0; i<60; i++) {
      const timeOffset = random() * 30 * 24 * 60 * 60 * 1000; // random time in last 30 days
      const action = actions[Math.floor(random() * actions.length)];
      logs.push({
        id: `mock-${i}`,
        child: activeChildId,
        action_taken: action,
        timestamp: new Date(now - timeOffset).toISOString(),
      });
    }
    return logs;
  }, [activeChildId]);

  const combinedLogs = [...allLogs, ...mockLogs];

  // Compute Chart Data (Stacked Bar Chart)
  const getChartData = () => {
    const now = new Date();
    let numBins = 24;
    let timeRangeMs = 24 * 60 * 60 * 1000;
    let labels = [];
    
    if (chartRange === 'Week') {
      numBins = 7;
      timeRangeMs = 7 * 24 * 60 * 60 * 1000;
      for(let i = 6; i >= 0; i--) {
        const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
        labels.push(d.toLocaleDateString('en-US', { weekday: 'short' }));
      }
    } else if (chartRange === 'Month') {
      numBins = 30;
      timeRangeMs = 30 * 24 * 60 * 60 * 1000;
      for(let i = 29; i >= 0; i--) {
        const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
        labels.push(d.getDate() % 5 === 0 ? d.getDate().toString() : '');
      }
    } else {
      for(let i = 23; i >= 0; i--) {
        const d = new Date(now.getTime() - i * 60 * 60 * 1000);
        labels.push(d.getHours() % 4 === 0 ? `${d.getHours()}:00` : '');
      }
    }

    const bins = new Array(numBins).fill(null).map(() => ({ sysLock: 0, appClose: 0, warning: 0, total: 0 }));
    const startTime = now.getTime() - timeRangeMs;

    combinedLogs.forEach(log => {
      const logTime = new Date(log.timestamp).getTime();
      if (logTime >= startTime && logTime <= now.getTime()) {
        const binIndex = Math.floor(((logTime - startTime) / timeRangeMs) * numBins);
        if (binIndex >= 0 && binIndex < numBins) {
          if (log.action_taken === 'SYSTEM_LOCKED') bins[binIndex].sysLock++;
          else if (['APP_CLOSED', 'WINDOW_CLOSED', 'APP_BLOCKED'].includes(log.action_taken)) bins[binIndex].appClose++;
          else if (log.action_taken === 'WARNING') bins[binIndex].warning++;
          bins[binIndex].total++;
        }
      }
    });

    const maxCount = Math.max(...bins.map(b => b.total), 1);
    
    // Scale heights to a max of 80% so they don't touch the very top
    const chartData = bins.map(b => ({
      sysLockPct: (b.sysLock / maxCount) * 80,
      appClosePct: (b.appClose / maxCount) * 80,
      warningPct: (b.warning / maxCount) * 80,
      totalCount: b.total
    }));

    return { chartData, labels, maxCount };
  };
  const { chartData, labels: chartLabels, maxCount } = getChartData();

  // Compute Alert Percentages using combined (real + mock) logs
  const combinedAlerts = combinedLogs.length || 1;
  const sysLockPct = Math.round((combinedLogs.filter(l => l.action_taken === 'SYSTEM_LOCKED').length / combinedAlerts) * 100);
  const appClosePct = Math.round((combinedLogs.filter(l => ['APP_CLOSED', 'WINDOW_CLOSED', 'APP_BLOCKED'].includes(l.action_taken)).length / combinedAlerts) * 100);
  const warningPct = Math.round((combinedLogs.filter(l => l.action_taken === 'WARNING').length / combinedAlerts) * 100);

  // Normalize percentages for the Pie Chart to ensure it adds up to 100% of the pie
  const pieTotal = sysLockPct + appClosePct + warningPct || 1;
  const sysLockPie = (sysLockPct / pieTotal) * 100;
  const appClosePie = (appClosePct / pieTotal) * 100;
  
  const pieGradient = allLogs.length > 0 
    ? `conic-gradient(#ef4444 0% ${sysLockPie}%, #f97316 ${sysLockPie}% ${sysLockPie + appClosePie}%, #8b5cf6 ${sysLockPie + appClosePie}% 100%)`
    : `conic-gradient(#374151 0% 100%)`;

  const totalScore = learningProgress.reduce((sum, p) => sum + (p.score || 0), 0);

  return (
    <div className="min-h-full p-2 lg:p-6 text-white font-sans">
      <div className="glass-card rounded-4xl p-6 lg:p-8 flex flex-col gap-8 w-full max-w-[1600px] mx-auto min-h-[85vh]">
        
        {/* TOP BAR: Avatars & Toggles */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <div className="flex items-center gap-4">
            <Link to="/parent/settings" className="flex items-center space-x-2 mr-4 group cursor-pointer" aria-label="Parent Profile Settings">
              <div className="h-10 w-10 bg-dashboard-neon-purple/20 text-dashboard-neon-purple rounded-full flex items-center justify-center shadow-neon-purple border border-dashboard-neon-purple/40 group-hover:bg-dashboard-neon-purple/40 transition-colors">
                <User className="h-5 w-5" />
              </div>
            </Link>
            
            {/* Child Selector (Avatars) */}
            <div className="flex items-center gap-4 bg-dashboard-panel/40 p-2 rounded-3xl border border-dashboard-border/50">
              {children.map(c => (
                <button
                  key={c.id}
                  onClick={() => setActiveChildId(c.id)}
                  className={`relative flex flex-col items-center group transition-all duration-300 ${activeChildId === c.id ? 'scale-110' : 'opacity-60 hover:opacity-100'}`}
                >
                  <div className={`h-12 w-12 rounded-full overflow-hidden border-2 ${activeChildId === c.id ? 'border-dashboard-neon-blue shadow-neon-blue' : 'border-transparent'} bg-dashboard-panel`}>
                    <img src={`https://api.dicebear.com/9.x/avataaars/svg?seed=${c.name}`} alt={c.name} className="w-full h-full object-cover" />
                  </div>
                  {activeChildId === c.id && (
                    <div className="mt-1 w-4 h-1 rounded-full bg-dashboard-neon-blue shadow-neon-blue" />
                  )}
                  <span className="text-[10px] mt-1 font-bold tracking-wider text-gray-300">{c.name}</span>
                </button>
              ))}
              {children.length === 0 && (
                <div className="text-sm text-gray-500 px-4">No children profiles found.</div>
              )}
            </div>
          </div>

          {/* Toggles */}
          <div className="flex items-center gap-4">
            {/* Shield Toggle */}
            <div className="flex items-center gap-3 bg-dashboard-panel/50 p-2.5 rounded-2xl border border-dashboard-border">
              <Shield className="h-5 w-5 text-dashboard-neon-green" />
              <div className="w-10 h-5 bg-dashboard-neon-green/30 rounded-full relative cursor-pointer">
                <div className="absolute right-1 top-1 w-3 h-3 bg-dashboard-neon-green rounded-full shadow-[0_0_8px_#10b981]" />
              </div>
            </div>
            {/* Clock Toggle */}
            <div 
              onClick={async () => {
                if (!activeChildId) return;
                try {
                  await restrictionsAPI.setTimer(activeChildId, 30);
                  setIsTimerActive(true);
                  alert("30-minute timer set successfully for the child's desktop!");
                  setTimeout(() => setIsTimerActive(false), 3000);
                } catch (e) {
                  console.error("Failed to set timer", e);
                  alert("Failed to set timer.");
                }
              }}
              className="flex items-center gap-3 bg-dashboard-panel/50 p-2.5 rounded-2xl border border-dashboard-border cursor-pointer hover:border-dashboard-neon-blue/50 transition-colors"
            >
              <Clock className={`h-5 w-5 transition-colors ${isTimerActive ? 'text-white' : 'text-dashboard-neon-blue'}`} />
              <div className={`w-10 h-5 rounded-full relative transition-all duration-300 ${isTimerActive ? 'bg-dashboard-neon-blue' : 'bg-dashboard-neon-blue/30'}`}>
                <div className={`absolute top-1 w-3 h-3 rounded-full transition-all duration-300 right-1 ${isTimerActive ? 'bg-white shadow-[0_0_8px_white]' : 'bg-dashboard-neon-blue shadow-[0_0_8px_#3b82f6]'}`} />
              </div>
            </div>
            {/* Theme Toggle */}
            <div 
              onClick={() => {
                const newTheme = !isDarkMode;
                setIsDarkMode(newTheme);
                if (newTheme) {
                  document.documentElement.classList.remove('light-theme');
                } else {
                  document.documentElement.classList.add('light-theme');
                }
              }}
              className="flex items-center gap-3 bg-dashboard-panel/50 p-2.5 rounded-2xl border border-dashboard-border cursor-pointer hover:border-dashboard-neon-purple/50 transition-colors"
            >
              {isDarkMode ? (
                <Moon className="h-5 w-5 text-dashboard-neon-purple" />
              ) : (
                <Sun className="h-5 w-5 text-dashboard-neon-orange" />
              )}
              <div className={`w-10 h-5 rounded-full relative transition-all duration-300 ${isDarkMode ? 'bg-dashboard-neon-purple/30' : 'bg-dashboard-neon-orange/30'}`}>
                <div className={`absolute top-1 w-3 h-3 rounded-full transition-all duration-300 ${isDarkMode ? 'left-1 bg-gray-400' : 'left-6 bg-white shadow-[0_0_8px_#f97316]'}`} />
              </div>
            </div>
          </div>
        </div>

        {/* MIDDLE SECTION: Large Chart & Alerts */}
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
          {/* Main Chart (Mocked as Bar Chart) */}
          <div className="xl:col-span-3 bg-dashboard-panel/40 backdrop-blur-md rounded-[2rem] p-6 border border-dashboard-border/50 flex flex-col relative overflow-hidden">
             <div className="flex justify-between items-center mb-8">
               <div className="flex items-center gap-3 text-gray-400">
                 <Activity className="h-5 w-5" />
                 <span className="text-sm font-semibold tracking-wider">ACTIVITY ANALYSIS</span>
               </div>
               <div className="flex gap-1 bg-dashboard-panel/50 p-1 rounded-xl border border-dashboard-border/50">
                 {['Day', 'Week', 'Month'].map(range => (
                   <button 
                     key={range}
                     onClick={() => setChartRange(range)}
                     className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${chartRange === range ? 'bg-dashboard-neon-blue text-white shadow-[0_0_10px_#3b82f6]' : 'text-gray-400 hover:text-white'}`}
                   >
                     {range}
                   </button>
                 ))}
               </div>
             </div>
             
             {/* Chart Area with Axes */}
             <div className="flex-1 flex w-full relative z-10">
               {/* Y-Axis */}
               <div className="flex flex-col justify-between items-end pr-4 text-xs text-gray-500 h-48 sm:h-64 pb-8 pt-4 border-r border-dashboard-border/50">
                 <span>{maxCount}</span>
                 {maxCount > 1 && <span>{Math.round(maxCount / 2)}</span>}
                 <span>0</span>
               </div>
               
               {/* Bars & X-Axis */}
               <div className="flex-1 flex flex-col h-full pl-2">
                 <div className="flex-1 flex items-end gap-1 sm:gap-2 h-48 sm:h-64 pt-4">
                   {chartData.map((data, i) => {
                     const hasAlert = data.totalCount > 0;
                     const totalHeight = data.sysLockPct + data.appClosePct + data.warningPct;
                     
                     return (
                       <div key={i} className="flex-1 flex flex-col justify-end items-center h-full group relative">
                         {hasAlert ? (
                           <div className="w-full flex flex-col justify-end rounded-t-sm overflow-hidden transition-all duration-500 ease-out hover:opacity-80" style={{ height: `${totalHeight}%` }}>
                             {data.warningPct > 0 && <div className="w-full bg-dashboard-neon-purple" style={{ height: `${(data.warningPct / totalHeight) * 100}%` }} />}
                             {data.appClosePct > 0 && <div className="w-full bg-dashboard-neon-orange" style={{ height: `${(data.appClosePct / totalHeight) * 100}%` }} />}
                             {data.sysLockPct > 0 && <div className="w-full bg-dashboard-neon-red" style={{ height: `${(data.sysLockPct / totalHeight) * 100}%` }} />}
                           </div>
                         ) : (
                           <div className="w-full bg-gray-700/30 rounded-t-sm transition-all duration-500 ease-out h-[2%]" />
                         )}
                         <div className="mt-2 text-[10px] text-gray-500 h-4 flex items-center justify-center whitespace-nowrap overflow-visible">
                           {chartLabels[i]}
                         </div>
                       </div>
                     );
                   })}
                 </div>
               </div>
             </div>
             
             {/* Dotted curve overlay simulation */}
             <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-30" preserveAspectRatio="none">
               <path d="M 0 150 Q 100 50, 300 120 T 600 80 T 900 160" fill="none" stroke="#3b82f6" strokeWidth="2" strokeDasharray="4 4" />
             </svg>
          </div>

          {/* Right Alerts / Notifications Feed Menu */}
          <div className="flex flex-col gap-4">
            {/* System Lock Button */}
            <Link to="/parent/activity" state={{ childId: activeChildId, filter: 'SYSTEM_LOCKED' }} className="bg-dashboard-neon-red/10 border border-dashboard-neon-red/30 rounded-2xl p-4 flex items-center justify-between group cursor-pointer hover:bg-dashboard-neon-red/20 transition-all">
              <div className="flex items-center gap-4">
                <div className="text-dashboard-neon-red"><AlertTriangle className="h-6 w-6" /></div>
                <div>
                  <h4 className="text-sm font-bold text-white">System Lock</h4>
                  <p className="text-xs text-gray-400">View all system lock events</p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-gray-500 group-hover:text-dashboard-neon-red transition-all" />
            </Link>

            {/* App Close Button */}
            <Link to="/parent/activity" state={{ childId: activeChildId, filter: 'APP_BLOCKED' }} className="bg-dashboard-neon-orange/10 border border-dashboard-neon-orange/30 rounded-2xl p-4 flex items-center justify-between group cursor-pointer hover:bg-dashboard-neon-orange/20 transition-all">
              <div className="flex items-center gap-4">
                <div className="text-dashboard-neon-orange"><AppWindow className="h-6 w-6" /></div>
                <div>
                  <h4 className="text-sm font-bold text-white">App Close</h4>
                  <p className="text-xs text-gray-400">View restricted app events</p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-gray-500 group-hover:text-dashboard-neon-orange transition-all" />
            </Link>

            {/* Warning Button */}
            <Link to="/parent/activity" state={{ childId: activeChildId, filter: 'WARNING' }} className="bg-dashboard-neon-purple/10 border border-dashboard-neon-purple/30 rounded-2xl p-4 flex items-center justify-between group cursor-pointer hover:bg-dashboard-neon-purple/20 transition-all">
              <div className="flex items-center gap-4">
                <div className="text-dashboard-neon-purple"><ShieldAlert className="h-6 w-6" /></div>
                <div>
                  <h4 className="text-sm font-bold text-white">Warning</h4>
                  <p className="text-xs text-gray-400">View keyword & general warnings</p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-gray-500 group-hover:text-dashboard-neon-purple transition-all" />
            </Link>

            {/* All Alerts Button */}
            <Link to="/parent/activity" state={{ childId: activeChildId, filter: 'ALL' }} className="bg-dashboard-neon-blue/10 border border-dashboard-neon-blue/30 rounded-2xl p-4 flex items-center justify-between group cursor-pointer hover:bg-dashboard-neon-blue/20 transition-all">
              <div className="flex items-center gap-4">
                <div className="text-dashboard-neon-blue"><Activity className="h-6 w-6" /></div>
                <div>
                  <h4 className="text-sm font-bold text-white">All Alerts</h4>
                  <p className="text-xs text-gray-400">View complete activity log</p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-gray-500 group-hover:text-dashboard-neon-blue transition-all" />
            </Link>
          </div>
        </div>

        {/* BOTTOM SECTION: 4 Widgets */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* 1. Pie Chart Widget */}
          <div className="bg-dashboard-panel/40 backdrop-blur-md rounded-[2rem] p-6 border border-dashboard-border/50 flex flex-col items-center justify-center relative min-h-[220px]">
            {/* CSS-based Donut Chart */}
            <div className="relative w-32 h-32 rounded-full flex items-center justify-center" 
                 style={{ background: pieGradient }}>
              <div className="absolute inset-2 bg-[#121827] rounded-full shadow-[inset_0_0_20px_rgba(0,0,0,0.8)] flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-dashboard-neon-blue drop-shadow-[0_0_8px_rgba(59,130,246,0.6)]">{totalScore}</span>
                <span className="text-[9px] text-gray-500 uppercase tracking-widest mt-[-2px]">Score</span>
              </div>
            </div>
            <div className="mt-6 w-full flex justify-between text-[10px] text-gray-400 font-semibold tracking-wider">
               <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-dashboard-neon-red"/> Sys Lock</span>
               <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-dashboard-neon-orange"/> App Close</span>
               <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-dashboard-neon-purple"/> Warning</span>
            </div>
          </div>

          {/* 2. Alert Progress Bars Widget */}
          <div className="bg-dashboard-panel/40 backdrop-blur-md rounded-[2rem] p-6 border border-dashboard-border/50 flex flex-col justify-center gap-5 min-h-[220px]">
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-gray-400">
                <span className="flex items-center gap-2"><AlertTriangle className="h-3 w-3 text-dashboard-neon-red"/> System Lock</span>
                <span>{sysLockPct}%</span>
              </div>
              <div className="w-full bg-gray-800 rounded-full h-1.5">
                <div className="bg-dashboard-neon-red h-1.5 rounded-full shadow-[0_0_10px_#ef4444]" style={{ width: `${sysLockPct}%` }}></div>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-gray-400">
                <span className="flex items-center gap-2"><AppWindow className="h-3 w-3 text-dashboard-neon-orange"/> App Close</span>
                <span>{appClosePct}%</span>
              </div>
              <div className="w-full bg-gray-800 rounded-full h-1.5">
                <div className="bg-dashboard-neon-orange h-1.5 rounded-full shadow-[0_0_10px_#f97316]" style={{ width: `${appClosePct}%` }}></div>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-gray-400">
                <span className="flex items-center gap-2"><ShieldAlert className="h-3 w-3 text-dashboard-neon-purple"/> Warning</span>
                <span>{warningPct}%</span>
              </div>
              <div className="w-full bg-gray-800 rounded-full h-1.5">
                <div className="bg-dashboard-neon-purple h-1.5 rounded-full shadow-neon-purple" style={{ width: `${warningPct}%` }}></div>
              </div>
            </div>
          </div>

          {/* 3. Academic Marks Widget */}
          <div className="bg-dashboard-panel/40 backdrop-blur-md rounded-[2rem] p-6 border border-dashboard-border/50 flex flex-col relative overflow-hidden min-h-[220px]">
            <div className="flex items-center gap-2 mb-4 relative z-10">
              <BookOpen className="h-4 w-4 text-dashboard-neon-blue" />
              <h3 className="text-sm font-bold text-gray-300 tracking-wider uppercase">Latest Mark</h3>
            </div>
            
            <div className="relative z-10 flex-1 flex flex-col justify-center">
              {marks.length === 0 ? (
                <div className="flex flex-col items-center justify-center opacity-40">
                  <BookOpen className="h-8 w-8 mb-2" />
                  <p className="text-[10px] text-gray-400 text-center uppercase tracking-widest">No Marks Uploaded</p>
                </div>
              ) : (
                <div className="flex flex-col justify-between h-full py-2">
                  <div>
                    <h4 className="font-black text-white text-xl tracking-tight leading-none group-hover:text-dashboard-neon-blue transition-colors">{marks[0].subject}</h4>
                    <p className="text-[10px] text-dashboard-neon-blue uppercase tracking-widest mt-1 font-semibold">{marks[0].exam_name}</p>
                  </div>
                  <div className="mt-4 flex items-end gap-1 border-t border-white/10 pt-3">
                    <span className="text-4xl font-black text-white leading-none tracking-tighter drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]">{marks[0].marks_obtained}</span>
                    <span className="text-sm text-gray-500 font-bold pb-1">/ {marks[0].total_marks}</span>
                  </div>
                </div>
              )}
            </div>
            {/* Background Decoration */}
            <div className="absolute right-0 bottom-0 w-32 h-32 bg-dashboard-neon-blue/10 rounded-full blur-2xl translate-y-1/2 translate-x-1/4 pointer-events-none"></div>
          </div>

          {/* 4. Controls / Lock Widget */}
          <div className="bg-dashboard-panel/40 backdrop-blur-md rounded-[2rem] p-6 border border-dashboard-border/50 flex flex-col items-center justify-center gap-6 min-h-[220px]">
            <div className="h-16 w-16 rounded-full bg-dashboard-neon-purple/20 flex items-center justify-center border border-dashboard-neon-purple/40 shadow-neon-purple">
              <Lock className="h-8 w-8 text-dashboard-neon-purple" />
            </div>
            <div className="flex flex-col gap-3 w-full">
               <div className="flex justify-between items-center text-xs text-gray-400">
                 <span>Safe Search</span>
                 <div className="w-8 h-4 bg-dashboard-neon-blue/30 rounded-full relative">
                   <div className="absolute right-1 top-0.5 w-3 h-3 bg-dashboard-neon-blue rounded-full shadow-[0_0_8px_#3b82f6]" />
                 </div>
               </div>
               <div className="flex justify-between items-center text-xs text-gray-400">
                 <span>App Filter</span>
                 <div className="w-8 h-4 bg-dashboard-neon-blue/30 rounded-full relative">
                   <div className="absolute right-1 top-0.5 w-3 h-3 bg-dashboard-neon-blue rounded-full shadow-[0_0_8px_#3b82f6]" />
                 </div>
               </div>
            </div>
          </div>
        </div>



      </div>
    </div>
  );
};

export default Overview;
