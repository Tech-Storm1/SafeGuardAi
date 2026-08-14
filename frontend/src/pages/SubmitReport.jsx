import React, { useState, useEffect } from 'react';
import { schoolAPI } from '../api/axios';
import { FileText, Send } from 'lucide-react';

const SubmitReport = () => {
  const [students, setStudents] = useState([]);
  const [reportForm, setReportForm] = useState({ child: '', title: '', report_type: 'Academic', content: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const stuRes = await schoolAPI.getStudents();
      setStudents(stuRes.data);
    } catch (error) {
      console.error("Error fetching students:", error);
    }
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await schoolAPI.submitReport(reportForm);
      alert("Report submitted successfully!");
      setReportForm({ child: '', title: '', report_type: 'Academic', content: '' });
    } catch (error) {
      alert("Failed to submit report.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in font-sans max-w-3xl mx-auto mt-8">
      <div className="flex items-center gap-4 mb-8">
        <div className="h-14 w-14 bg-dashboard-neon-purple/20 text-dashboard-neon-purple rounded-full flex items-center justify-center shadow-[0_0_15px_rgba(139,92,246,0.3)] border border-dashboard-neon-purple/40">
          <FileText className="h-7 w-7" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Submit Child Report</h1>
          <p className="text-gray-400 mt-1">File an academic or behavioral report for a registered student.</p>
        </div>
      </div>
      
      <div className="bg-dashboard-panel/40 backdrop-blur-md rounded-[2rem] p-8 border border-dashboard-border/50 shadow-xl relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-dashboard-neon-purple/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

        <form onSubmit={handleReportSubmit} className="space-y-6 relative z-10">
          <div>
            <label className="block text-gray-300 text-sm font-semibold mb-2 ml-1">Select Student</label>
            <select required className="w-full bg-surface-900/50 border border-surface-600 rounded-xl p-3.5 text-white focus:outline-none focus:border-dashboard-neon-purple transition-colors appearance-none"
              value={reportForm.child} onChange={e => setReportForm({...reportForm, child: e.target.value})}>
              <option value="">Select a student...</option>
              {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.device_id})</option>)}
            </select>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-gray-300 text-sm font-semibold mb-2 ml-1">Title</label>
              <input required type="text" placeholder="e.g. Midterm Progress" className="w-full bg-surface-900/50 border border-surface-600 rounded-xl p-3.5 text-white focus:outline-none focus:border-dashboard-neon-purple transition-colors" 
                value={reportForm.title} onChange={e => setReportForm({...reportForm, title: e.target.value})} />
            </div>
            <div>
              <label className="block text-gray-300 text-sm font-semibold mb-2 ml-1">Type</label>
              <select className="w-full bg-surface-900/50 border border-surface-600 rounded-xl p-3.5 text-white focus:outline-none focus:border-dashboard-neon-purple transition-colors appearance-none"
                value={reportForm.report_type} onChange={e => setReportForm({...reportForm, report_type: e.target.value})}>
                <option value="Academic">Academic</option>
                <option value="Behavioral">Behavioral</option>
                <option value="General">General</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-gray-300 text-sm font-semibold mb-2 ml-1">Report Content</label>
            <textarea required rows="5" placeholder="Enter detailed report here..." className="w-full bg-surface-900/50 border border-surface-600 rounded-xl p-3.5 text-white focus:outline-none focus:border-dashboard-neon-purple transition-colors resize-none"
              value={reportForm.content} onChange={e => setReportForm({...reportForm, content: e.target.value})}></textarea>
          </div>
          
          <div className="pt-4">
            <button type="submit" disabled={isSubmitting} className={`w-full flex items-center justify-center gap-2 bg-dashboard-neon-purple/20 hover:bg-dashboard-neon-purple/30 text-dashboard-neon-purple border border-dashboard-neon-purple/50 font-bold py-4 rounded-xl transition-all shadow-[0_0_15px_rgba(139,92,246,0.15)] hover:shadow-[0_0_20px_rgba(139,92,246,0.3)] ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}>
              <Send className="h-5 w-5" />
              {isSubmitting ? 'Submitting...' : 'Submit Report'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SubmitReport;
