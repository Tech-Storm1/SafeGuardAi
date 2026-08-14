import React, { useState, useEffect } from 'react';
import { schoolAPI } from '../api/axios';
import { BookOpen, Send } from 'lucide-react';

const SubmitMarks = () => {
  const [students, setStudents] = useState([]);
  const [markForm, setMarkForm] = useState({ child: '', exam_name: '', subject: '', marks_obtained: '', total_marks: '' });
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

  const handleMarkSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await schoolAPI.submitMarks(markForm);
      alert("Marks uploaded successfully!");
      setMarkForm({ child: '', exam_name: '', subject: '', marks_obtained: '', total_marks: '' });
    } catch (error) {
      alert("Failed to upload marks.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in font-sans max-w-3xl mx-auto mt-8">
      <div className="flex items-center gap-4 mb-8">
        <div className="h-14 w-14 bg-dashboard-neon-blue/20 text-dashboard-neon-blue rounded-full flex items-center justify-center shadow-[0_0_15px_rgba(59,130,246,0.3)] border border-dashboard-neon-blue/40">
          <BookOpen className="h-7 w-7" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Upload Marks</h1>
          <p className="text-gray-400 mt-1">Upload academic test and exam marks for a student.</p>
        </div>
      </div>
      
      <div className="bg-dashboard-panel/40 backdrop-blur-md rounded-[2rem] p-8 border border-dashboard-border/50 shadow-xl relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-dashboard-neon-blue/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

        <form onSubmit={handleMarkSubmit} className="space-y-6 relative z-10">
          <div>
            <label className="block text-gray-300 text-sm font-semibold mb-2 ml-1">Select Student</label>
            <select required className="w-full bg-surface-900/50 border border-surface-600 rounded-xl p-3.5 text-white focus:outline-none focus:border-dashboard-neon-blue transition-colors appearance-none"
              value={markForm.child} onChange={e => setMarkForm({...markForm, child: e.target.value})}>
              <option value="">Select a student...</option>
              {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.device_id})</option>)}
            </select>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-gray-300 text-sm font-semibold mb-2 ml-1">Exam / Test Name</label>
              <input required type="text" placeholder="e.g. Midterm Fall 2026" className="w-full bg-surface-900/50 border border-surface-600 rounded-xl p-3.5 text-white focus:outline-none focus:border-dashboard-neon-blue transition-colors" 
                value={markForm.exam_name} onChange={e => setMarkForm({...markForm, exam_name: e.target.value})} />
            </div>
            <div>
              <label className="block text-gray-300 text-sm font-semibold mb-2 ml-1">Subject</label>
              <input required type="text" placeholder="e.g. Mathematics" className="w-full bg-surface-900/50 border border-surface-600 rounded-xl p-3.5 text-white focus:outline-none focus:border-dashboard-neon-blue transition-colors" 
                value={markForm.subject} onChange={e => setMarkForm({...markForm, subject: e.target.value})} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-gray-300 text-sm font-semibold mb-2 ml-1">Marks Obtained</label>
              <input required type="number" step="0.5" min="0" placeholder="e.g. 85.5" className="w-full bg-surface-900/50 border border-surface-600 rounded-xl p-3.5 text-white focus:outline-none focus:border-dashboard-neon-blue transition-colors" 
                value={markForm.marks_obtained} onChange={e => setMarkForm({...markForm, marks_obtained: e.target.value})} />
            </div>
            <div>
              <label className="block text-gray-300 text-sm font-semibold mb-2 ml-1">Total Marks</label>
              <input required type="number" step="0.5" min="1" placeholder="e.g. 100" className="w-full bg-surface-900/50 border border-surface-600 rounded-xl p-3.5 text-white focus:outline-none focus:border-dashboard-neon-blue transition-colors" 
                value={markForm.total_marks} onChange={e => setMarkForm({...markForm, total_marks: e.target.value})} />
            </div>
          </div>
          
          <div className="pt-4">
            <button type="submit" disabled={isSubmitting} className={`w-full flex items-center justify-center gap-2 bg-dashboard-neon-blue/20 hover:bg-dashboard-neon-blue/30 text-dashboard-neon-blue border border-dashboard-neon-blue/50 font-bold py-4 rounded-xl transition-all shadow-[0_0_15px_rgba(59,130,246,0.15)] hover:shadow-[0_0_20px_rgba(59,130,246,0.3)] ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}>
              <Send className="h-5 w-5" />
              {isSubmitting ? 'Uploading...' : 'Upload Marks'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SubmitMarks;
