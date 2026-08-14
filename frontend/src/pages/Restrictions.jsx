import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Search, Filter, AlertTriangle, XCircle, Lock } from 'lucide-react';
import { restrictionsAPI } from '../api/axios';

const SeverityBadge = ({ level }) => {
  const configs = {
    1: { icon: AlertTriangle, text: 'Warning', color: 'text-yellow-300 bg-yellow-500/30 border-yellow-500/50' },
    2: { icon: XCircle, text: 'Close App', color: 'text-cyan-300 bg-cyan-500/30 border-cyan-500/50' },
    3: { icon: Lock, text: 'Lock System', color: 'text-red-300 bg-red-500/30 border-red-500/50' },
  };
  const config = configs[level] || configs[2];
  const Icon = config.icon;
  
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${config.color}`}>
      <Icon className="w-3.5 h-3.5" />
      {config.text}
    </span>
  );
};

const Restrictions = ({ initialTab = 'KEYWORD' }) => {
  const [activeTab, setActiveTab] = useState(initialTab);
  
  // Sync tab if prop changes
  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);
  const [children, setChildren] = useState([]);
  const [activeChildId, setActiveChildId] = useState(null);
  
  const [keywords, setKeywords] = useState([]);
  const [apps, setApps] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Form State
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAddChildModal, setShowAddChildModal] = useState(false);
  const [newValue, setNewValue] = useState("");
  const [newSeverity, setNewSeverity] = useState(2); // Default to "Close App"
  const [newChildName, setNewChildName] = useState("");
  const [newDeviceId, setNewDeviceId] = useState("");

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const childrenRes = await restrictionsAPI.getChildren();
      if (childrenRes.data.length > 0) {
        setChildren(childrenRes.data);
        if (!activeChildId) setActiveChildId(childrenRes.data[0].id);
      }
      
      const [kwRes, appRes] = await Promise.all([
        restrictionsAPI.getKeywords(),
        restrictionsAPI.getApps()
      ]);
      setKeywords(kwRes.data);
      setApps(appRes.data);
    } catch (err) {
      console.error("Failed to fetch data", err);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddRule = async () => {
    if (!newValue || !activeChildId) return;
    try {
      if (activeTab === 'KEYWORD') {
        await restrictionsAPI.addKeyword({ child: activeChildId, keyword: newValue, severity_level: newSeverity });
      } else if (activeTab === 'APP') {
        await restrictionsAPI.addApp({ child: activeChildId, app_name: newValue, is_blocked: true, severity_level: newSeverity });
      }
      setNewValue("");
      setNewSeverity(2);
      setShowAddModal(false);
      fetchData();
    } catch (err) {
      console.error("Failed to add rule", err);
    }
  };

  const handleCreateChild = async () => {
    if (!newChildName || !newDeviceId) return;
    try {
      await restrictionsAPI.addChild({ name: newChildName, device_id: newDeviceId });
      setShowAddChildModal(false);
      setNewChildName("");
      setNewDeviceId("");
      fetchData(); // Refresh children list
    } catch (err) {
      console.error("Failed to add child", err);
    }
  };

  const handleDeleteRule = async (id, type) => {
    try {
      if (type === 'KEYWORD') await restrictionsAPI.deleteKeyword(id);
      if (type === 'APP') await restrictionsAPI.deleteApp(id);
      fetchData();
    } catch (err) {
      console.error("Failed to delete rule", err);
    }
  };

  // Prepare UI data based on active tab
  let filtered = [];
  if (activeTab === 'KEYWORD') {
    filtered = keywords
      .filter(k => k.child === activeChildId || k.child?.id === activeChildId)
      .map(k => ({ id: k.id, value: k.keyword, type: 'KEYWORD', severity: k.severity_level, date: String(k.created_at).split('T')[0] }));
  } else if (activeTab === 'APP') {
    filtered = apps
      .filter(a => a.child === activeChildId || a.child?.id === activeChildId)
      .map(a => ({ id: a.id, value: a.app_name, type: 'APP', severity: a.severity_level, date: String(a.created_at).split('T')[0] }));
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Manage Restrictions</h1>
          <p className="text-dark-400 text-sm mt-1">Add, edit, or remove system rules.</p>
        </div>
        <div className="flex items-center gap-4">
          <select 
            value={activeChildId || ""}
            onChange={(e) => setActiveChildId(Number(e.target.value))}
            className="px-4 py-2 border border-primary-500/30 rounded-xl bg-surface-700 text-white focus:outline-none focus:ring-2 focus:ring-primary-500/30"
          >
            {children.length === 0 ? <option value="">No children found</option> : null}
            {children.map(c => <option key={c.id} value={c.id}>{c.name}'s PC</option>)}
          </select>

          <button 
            onClick={() => setShowAddChildModal(true)}
            className="px-4 py-2 border border-primary-500/30 rounded-xl text-sm font-medium text-white hover:bg-surface-600 transition-colors"
          >
            + Register PC
          </button>

          <button 
            onClick={() => setShowAddModal(true)}
            className="bg-green-500 hover:bg-green-600 text-white px-5 py-2.5 rounded-xl font-medium shadow-sm shadow-green-500/20 flex items-center gap-2 transition-all hover:scale-105 active:scale-95"
            disabled={!activeChildId}
          >
            <Plus className="w-5 h-5" />
            Add New Rule
          </button>
        </div>
      </div>

      {showAddChildModal && (
        <div className="bg-surface-800 p-6 rounded-2xl mb-6 border border-primary-500/30 shadow-lg shadow-primary-500/20 space-y-4 animate-in fade-in zoom-in duration-300">
          <h3 className="font-bold text-white text-lg">Register New Monitored Device</h3>
          <div className="flex gap-4">
            <input 
              type="text" 
              value={newChildName}
              onChange={(e) => setNewChildName(e.target.value)}
              placeholder="Child Name (e.g. Sarah)"
              className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/20"
            />
            <input 
              type="text" 
              value={newDeviceId}
              onChange={(e) => setNewDeviceId(e.target.value)}
              placeholder="Unique Device ID (from main.py)"
              className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/20"
            />
          </div>
          <div className="flex justify-end gap-3">
            <button onClick={() => setShowAddChildModal(false)} className="px-6 py-2 text-dark-300 font-medium">Cancel</button>
            <button onClick={handleCreateChild} className="px-6 py-2 bg-green-500 text-white font-medium rounded-xl hover:bg-green-600">Register</button>
          </div>
        </div>
      )}

      {showAddModal && (
        <div className="bg-surface-800 p-4 rounded-2xl mb-6 border border-primary-500/30 shadow-lg shadow-primary-500/20 flex items-center gap-4 animate-in fade-in zoom-in duration-300">
          <input 
            type="text" 
            value={newValue}
            onChange={(e) => setNewValue(e.target.value)}
            placeholder={`Enter ${activeTab === 'KEYWORD' ? 'word to block' : 'app name to block'}...`}
            className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/20"
          />
          
          <select 
            value={newSeverity}
            onChange={(e) => setNewSeverity(Number(e.target.value))}
            className="px-4 py-3 border border-primary-500/30 rounded-xl bg-surface-700 text-white text-sm"
          >
            <option value={1}>⚠️ Warning Only</option>
            <option value={2}>🚫 Close App</option>
            <option value={3}>🔒 Lock System</option>
          </select>

          <button onClick={handleAddRule} className="px-6 py-3 bg-blue-500 text-white font-medium rounded-xl hover:bg-blue-600 transition-colors">
            Save
          </button>
          <button onClick={() => setShowAddModal(false)} className="px-6 py-3 bg-surface-700 text-white font-medium rounded-xl hover:bg-surface-600 transition-colors">
            Cancel
          </button>
        </div>
      )}

      <div className="bg-surface-800 rounded-2xl shadow-lg shadow-primary-500/20 border border-primary-500/30 flex-1 flex flex-col overflow-hidden">
        {/* Tabs */}
        <div className="flex border-b border-primary-500/30 px-6 pt-4 gap-6">
          {['KEYWORD', 'APP'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-4 px-2 font-medium text-sm transition-colors relative ${
                activeTab === tab ? 'text-secondary-400' : 'text-dark-300 hover:text-dark-200'
              }`}
            >
              {tab.charAt(0) + tab.slice(1).toLowerCase()}s
              {activeTab === tab && (
                <span className="absolute bottom-0 left-0 w-full h-0.5 bg-green-500 rounded-t-full" />
              )}
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="flex-1 overflow-auto relative">
          {isLoading && <div className="absolute inset-0 bg-surface-900/50 backdrop-blur-sm z-10 flex items-center justify-center font-medium text-white">Loading data...</div>}
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-700/50 text-white text-xs uppercase tracking-wider">
                <th className="px-6 py-4 font-medium">Rule Value</th>
                <th className="px-6 py-4 font-medium">Action Level</th>
                <th className="px-6 py-4 font-medium">Date Added</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary-500/20">
              {filtered.map(rule => (
                <tr key={rule.id} className="hover:bg-surface-700/50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="font-medium text-white">{rule.value}</div>
                    <div className="text-xs text-dark-300 mt-0.5">{rule.type}</div>
                  </td>
                  <td className="px-6 py-4">
                    <SeverityBadge level={rule.severity} />
                  </td>
                  <td className="px-6 py-4 text-sm text-dark-300">{rule.date}</td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => handleDeleteRule(rule.id, activeTab)}
                      className="p-2 text-dark-300 hover:text-danger-400 hover:bg-danger-500/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && !isLoading && (
                <tr>
                  <td colSpan="3" className="px-6 py-12 text-center text-dark-300">
                    No rules found for this category.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Restrictions;
