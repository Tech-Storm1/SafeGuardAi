import React, { useState, useEffect } from 'react';
import { Plus, Trash2, MonitorPlay } from 'lucide-react';
import { restrictionsAPI } from '../api/axios';

const COMMON_APPS = [
  { name: 'Google Chrome', exe: 'chrome.exe' },
  { name: 'Microsoft Edge', exe: 'msedge.exe' },
  { name: 'Notepad', exe: 'notepad.exe' },
  { name: 'Calculator', exe: 'calc.exe' },
  { name: 'Paint', exe: 'mspaint.exe' },
  { name: 'Word', exe: 'winword.exe' },
  { name: 'Excel', exe: 'excel.exe' },
  { name: 'PowerPoint', exe: 'powerpnt.exe' },
  { name: 'VS Code', exe: 'code' },
  { name: 'Spotify', exe: 'spotify.exe' },
  { name: 'VLC Media Player', exe: 'vlc.exe' },
  { name: 'Custom (Advanced)', exe: 'custom' },
];

const AllowedApps = () => {
  const [children, setChildren] = useState([]);
  const [activeChildId, setActiveChildId] = useState(null);
  const [allowedApps, setAllowedApps] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Form State
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedApp, setSelectedApp] = useState("");
  const [newName, setNewName] = useState("");
  const [newExePath, setNewExePath] = useState("");
  const [newUnlockScore, setNewUnlockScore] = useState(0);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const childrenRes = await restrictionsAPI.getChildren();
      if (childrenRes.data.length > 0) {
        setChildren(childrenRes.data);
        if (!activeChildId) setActiveChildId(childrenRes.data[0].id);
      }

      const appRes = await restrictionsAPI.getAllowedApps();
      setAllowedApps(appRes.data);
    } catch (err) {
      console.error("Failed to fetch data", err);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddApp = async () => {
    if (!activeChildId) return;

    let finalName = newName;
    let finalExeP = newExePath;

    if (selectedApp && selectedApp !== 'Custom (Advanced)') {
      const found = COMMON_APPS.find(a => a.name === selectedApp);
      if (found) {
        finalName = found.name;
        finalExeP = found.exe;
      }
    } else {
      if (!finalName) return;
      // If they just write the app name and no exe_path is provided, use the name as the command
      if (!finalExeP) finalExeP = finalName;
    }

    try {
      await restrictionsAPI.addAllowedApp({
        child: activeChildId,
        name: finalName,
        exe_path: finalExeP,
        unlock_score: newUnlockScore
      });
      setNewName("");
      setNewExePath("");
      setNewUnlockScore(0);
      setSelectedApp("");
      setShowAddModal(false);
      fetchData();
    } catch (err) {
      console.error("Failed to add allowed app", err);
    }
  };

  const handleDeleteApp = async (id) => {
    try {
      await restrictionsAPI.deleteAllowedApp(id);
      fetchData();
    } catch (err) {
      console.error("Failed to delete allowed app", err);
    }
  };

  const filteredApps = allowedApps
    .filter(a => a.child === activeChildId || a.child?.id === activeChildId)
    .map(a => ({ id: a.id, name: a.name, exe_path: a.exe_path, unlock_score: a.unlock_score, date: String(a.created_at).split('T')[0] }));

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Allowed Apps (Kiosk)</h1>
          <p className="text-dark-400 text-sm mt-1">Manage applications permitted to run on the custom Kiosk Desktop.</p>
        </div>
        <div className="flex items-center gap-4">
          <select
            value={activeChildId || ""}
            onChange={(e) => setActiveChildId(Number(e.target.value))}
            className="px-4 py-2 border border-primary-500/30 rounded-xl bg-surface-700 bg-black text-white focus:outline-none focus:ring-2 focus:ring-primary-500/30"
          >
            {children.length === 0 ? <option value="">No children found</option> : null}
            {children.map(c => <option key={c.id} value={c.id}>{c.name}'s PC</option>)}
          </select>

          <button
            onClick={() => setShowAddModal(true)}
            className="bg-green-500 hover:bg-green-600 text-white px-5 py-2.5 rounded-xl font-medium shadow-sm shadow-green-500/20 flex items-center gap-2 transition-all hover:scale-105 active:scale-95"
            disabled={!activeChildId}
          >
            <Plus className="w-5 h-5" />
            Add Allowed App
          </button>
        </div>
      </div>

      {showAddModal && (
        <div className="bg-surface-800 p-4 rounded-2xl mb-6 border border-primary-500/30 shadow-lg shadow-primary-500/20 flex items-center gap-4 animate-in fade-in zoom-in duration-300">
          <select
            value={selectedApp}
            onChange={(e) => {
              setSelectedApp(e.target.value);
              if (e.target.value !== 'Custom (Advanced)') {
                setNewName(""); setNewExePath(""); // clear custom inputs
              }
            }}
            className="flex-1 px-4 py-3 border border-primary-500/30 rounded-xl bg-surface-700 bg-black text-white focus:outline-none focus:ring-2 focus:ring-primary-500/30"
          >
            <option value="" disabled>Select an App...</option>
            {COMMON_APPS.map(app => (
              <option key={app.name} value={app.name}>{app.name}</option>
            ))}
          </select>

          {selectedApp === 'Custom (Advanced)' && (
            <>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="App Name (e.g. Roblox)"
                className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/20"
              />
              <input
                type="text"
                value={newExePath}
                onChange={(e) => setNewExePath(e.target.value)}
                placeholder="Command or Path (optional)"
                className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/20"
              />
            </>
          )}

          <div className="flex items-center gap-2">
            <span className="text-white text-sm">Cost:</span>
            <input
              type="number"
              min="0"
              value={newUnlockScore}
              onChange={(e) => setNewUnlockScore(Number(e.target.value))}
              placeholder="0 points"
              className="w-24 px-3 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/20"
              title="AI Tutor Points required to unlock this app"
            />
          </div>

          <button onClick={handleAddApp} className="px-6 py-3 bg-blue-500 text-white font-medium rounded-xl hover:bg-blue-600 transition-colors">
            Save
          </button>
          <button onClick={() => { setShowAddModal(false); setSelectedApp(""); }} className="px-6 py-3 bg-surface-700 text-white font-medium rounded-xl hover:bg-surface-600 transition-colors">
            Cancel
          </button>
        </div>
      )}

      <div className="bg-surface-800 rounded-2xl shadow-lg shadow-primary-500/20 border border-primary-500/30 flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-auto relative mt-2">
          {isLoading && <div className="absolute inset-0 bg-surface-900/50 backdrop-blur-sm z-10 flex items-center justify-center font-medium text-white">Loading data...</div>}
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-700/50 text-white text-xs uppercase tracking-wider">
                <th className="px-6 py-4 font-medium">App Name & Path</th>
                <th className="px-6 py-4 font-medium">Status / Cost</th>
                <th className="px-6 py-4 font-medium">Date Added</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary-500/20">
              {filteredApps.map(app => (
                <tr key={app.id} className="hover:bg-surface-700/50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="font-medium text-white">{app.name}</div>
                    <div className="text-xs text-dark-300 mt-0.5">{app.exe_path}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-2 items-start">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border text-green-300 bg-green-500/30 border-green-500/50`}>
                        <MonitorPlay className="w-3.5 h-3.5" />
                        Allowed
                      </span>
                      {app.unlock_score > 0 && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border text-yellow-300 bg-yellow-500/30 border-yellow-500/50">
                          Cost: {app.unlock_score} pts
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-dark-300">{app.date}</td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => handleDeleteApp(app.id)}
                      className="p-2 text-dark-300 hover:text-danger-400 hover:bg-danger-500/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredApps.length === 0 && !isLoading && (
                <tr>
                  <td colSpan="4" className="px-6 py-12 text-center text-dark-300">
                    No allowed apps found. Add one above.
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

export default AllowedApps;
