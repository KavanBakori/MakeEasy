import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Target, 
  TrendingUp, 
  Calendar, 
  Plus, 
  Trash2, 
  CheckCircle2,
  ChevronRight,
  Clock,
  X
} from 'lucide-react';

const getRemainingDays = (deadline) => {
  if (!deadline) return null;
  const diff = new Date(deadline) - new Date();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

const getStatusColor = (days, completed) => {
  if (completed) return 'text-green-500';
  if (days === null) return 'text-secondary';
  if (days <= 7) return 'text-red-500';
  if (days <= 30) return 'text-yellow-500';
  return 'text-green-500';
};
import api from '../utils/api';

const LongTerm = () => {
  const [goals, setGoals] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newGoal, setNewGoal] = useState({ title: '', deadline: '', description: '' });
  const [selectedGoal, setSelectedGoal] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchGoals();
  }, []);

  const fetchGoals = async () => {
    try {
      const { data } = await api.get('/ltgoals');
      setGoals(data);
    } catch (err) {
      console.error('Error fetching goals:', err);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newGoal.title) return;
    setLoading(true);
    try {
      const { data } = await api.post('/ltgoals', newGoal);
      setGoals([data, ...goals]);
      setNewGoal({ title: '', deadline: '', description: '' });
      setIsAdding(false);
    } catch (err) {
      console.error('Error adding goal:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleGoal = async (id, completed) => {
    try {
      const { data } = await api.put(`/ltgoals/${id}`, { completed: !completed });
      setGoals(goals.map(g => g._id === id ? data : g));
    } catch (err) {
      console.error('Error toggling goal:', err);
    }
  };

  const deleteGoal = async (id) => {
    if (!window.confirm('Delete this vision?')) return;
    try {
      await api.delete(`/ltgoals/${id}`);
      setGoals(goals.filter(g => g._id !== id));
    } catch (err) {
      console.error('Error deleting goal:', err);
    }
  };

  return (
    <div className="space-y-8 lg:space-y-10">
      <header className="flex flex-col sm:flex-row justify-between sm:items-end gap-6">
        <div>
          <h1 className="text-3xl lg:text-4xl font-bold tracking-tight">Vision Board</h1>
          <p className="text-secondary mt-1 lg:text-lg">Long-term aspirations.</p>
        </div>
        <button
          onClick={() => setIsAdding(true)}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-white text-black rounded-2xl font-bold hover:bg-neutral-200 transition-all w-full sm:w-fit"
        >
          <Plus className="w-5 h-5" />
          Set New Vision
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
        <AnimatePresence>
          {isAdding && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="p-6 lg:p-8 premium-card rounded-[2rem] lg:rounded-[2.5rem] border-white/20 bg-white/5"
            >
              <form onSubmit={handleAdd} className="space-y-6">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-secondary uppercase tracking-widest ml-1">The Goal</label>
                  <input 
                    autoFocus
                    value={newGoal.title}
                    onChange={(e) => setNewGoal({...newGoal, title: e.target.value})}
                    placeholder="Goal Title..."
                    className="w-full bg-transparent text-xl lg:text-2xl font-bold outline-none placeholder:text-white/10"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-secondary uppercase tracking-widest ml-1">Target Deadline</label>
                  <input 
                    type="date"
                    value={newGoal.deadline}
                    onChange={(e) => setNewGoal({...newGoal, deadline: e.target.value})}
                    className="w-full bg-white/5 border border-border rounded-xl px-4 py-2.5 outline-none focus:border-white/20 transition-all text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-secondary uppercase tracking-widest ml-1">Description</label>
                  <textarea 
                    value={newGoal.description}
                    onChange={(e) => setNewGoal({...newGoal, description: e.target.value})}
                    placeholder="Why this matters..."
                    className="w-full bg-white/5 border border-border rounded-xl px-4 py-2.5 outline-none focus:border-white/20 transition-all min-h-[80px] lg:min-h-[100px] resize-none text-sm"
                  />
                </div>
                <div className="flex gap-4 pt-2">
                  <button 
                    type="button"
                    onClick={() => setIsAdding(false)}
                    className="flex-1 py-3 rounded-xl font-bold hover:bg-white/5 transition-all text-secondary text-sm"
                  >
                    Cancel
                  </button>
                  <button 
                    disabled={loading || !newGoal.title}
                    className="flex-1 py-3 bg-white text-black rounded-xl font-bold hover:bg-neutral-200 transition-all disabled:opacity-50 text-sm"
                  >
                    {loading ? '...' : 'Confirm'}
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {goals.map((goal) => (
          <motion.div
            key={goal._id}
            layout
            className={`p-6 lg:p-8 premium-card rounded-[2rem] lg:rounded-[2.5rem] flex flex-col ${goal.completed ? 'opacity-60 grayscale' : ''}`}
          >
            <div className="flex justify-between items-start mb-6 lg:mb-8">
              <div className={`p-3 lg:p-4 rounded-xl lg:rounded-2xl ${goal.completed ? 'bg-green-500/10' : 'bg-white/5'} border border-border`}>
                <Target className={`w-6 h-6 lg:w-8 lg:h-8 ${goal.completed ? 'text-green-500' : 'text-white'}`} />
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => toggleGoal(goal._id, goal.completed)}
                  className={`flex items-center gap-2 px-3 lg:px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${
                    goal.completed 
                      ? 'bg-green-500 text-black' 
                      : 'bg-white/5 text-secondary hover:text-white border border-border'
                  }`}
                >
                  {goal.completed ? <CheckCircle2 className="w-3 h-3 lg:w-4 h-4" /> : 'Done'}
                </button>
                <button onClick={() => deleteGoal(goal._id)} className="p-2 hover:bg-red-500/10 rounded-xl text-secondary hover:text-red-400">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <h3 className="text-2xl lg:text-3xl font-bold mb-3 lg:mb-4">{goal.title}</h3>
            <p className="text-sm lg:text-base text-secondary leading-relaxed mb-4 flex-1 line-clamp-3">
              {goal.description}
            </p>
            {goal.description && (
              <button 
                onClick={() => setSelectedGoal(goal)}
                className="flex items-center gap-1 text-xs lg:text-sm font-bold text-white/70 hover:text-white mb-6 hover:translate-x-0.5 transition-all w-fit"
              >
                Read Description <ChevronRight className="w-4 h-4" />
              </button>
            )}

            <div className="grid grid-cols-2 gap-4 pt-6 lg:pt-8 border-t border-border mt-auto">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-secondary uppercase tracking-widest flex items-center gap-1.5">
                  <Calendar className="w-3 h-3" /> Deadline
                </span>
                <p className="font-bold text-xs lg:text-sm">{goal.deadline ? new Date(goal.deadline).toLocaleDateString() : 'N/A'}</p>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-secondary uppercase tracking-widest flex items-center gap-1.5">
                  <Clock className="w-3 h-3" /> Remaining
                </span>
                <p className={`font-bold text-sm lg:text-base mt-1 ${getStatusColor(getRemainingDays(goal.deadline), goal.completed)}`}>
                  {goal.completed ? 'Achieved' : (
                    getRemainingDays(goal.deadline) !== null ? (
                      getRemainingDays(goal.deadline) < 0 ? 'Overdue' : 
                      getRemainingDays(goal.deadline) === 0 ? 'Today' : 
                      `${getRemainingDays(goal.deadline)} Days`
                    ) : 'No Deadline'
                  )}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {selectedGoal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="w-full max-w-3xl bg-surface border border-border rounded-3xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden"
            >
              <div className="p-6 lg:p-8 border-b border-border flex justify-between items-start bg-surface-hover/50">
                <div className="space-y-2">
                  <span className="px-3 py-1 bg-white/5 border border-border rounded-lg text-[10px] font-bold text-secondary uppercase tracking-widest">
                    Vision Goal
                  </span>
                  <h3 className="text-xl lg:text-3xl font-bold mt-2 pr-6">
                    {selectedGoal.title}
                  </h3>
                  <div className="flex items-center gap-4 text-xs text-secondary mt-1">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      <span>Deadline: {selectedGoal.deadline ? new Date(selectedGoal.deadline).toLocaleDateString() : 'N/A'}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      <span className={getStatusColor(getRemainingDays(selectedGoal.deadline), selectedGoal.completed)}>
                        {selectedGoal.completed ? 'Achieved' : (
                          getRemainingDays(selectedGoal.deadline) !== null ? (
                            getRemainingDays(selectedGoal.deadline) < 0 ? 'Overdue' : 
                            getRemainingDays(selectedGoal.deadline) === 0 ? 'Today' : 
                            `${getRemainingDays(selectedGoal.deadline)} Days Left`
                          ) : 'No Deadline'
                        )}
                      </span>
                    </div>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedGoal(null)}
                  className="p-2 hover:bg-white/5 rounded-xl transition-colors shrink-0"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 lg:p-10">
                <p className="text-base lg:text-lg text-secondary leading-relaxed whitespace-pre-wrap">
                  {selectedGoal.description}
                </p>
              </div>

              <div className="p-6 border-t border-border flex justify-end gap-3 bg-surface-hover/50">
                <button 
                  onClick={() => {
                    toggleGoal(selectedGoal._id, selectedGoal.completed);
                    setSelectedGoal({ ...selectedGoal, completed: !selectedGoal.completed });
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${
                    selectedGoal.completed 
                      ? 'bg-green-500 text-black font-extrabold' 
                      : 'bg-white/5 text-secondary hover:text-white border border-border'
                  }`}
                >
                  {selectedGoal.completed ? 'Mark Active' : 'Mark Achieved'}
                </button>
                <button
                  onClick={() => setSelectedGoal(null)}
                  className="px-6 py-2.5 bg-white text-black rounded-xl text-sm font-bold hover:bg-neutral-200 transition-all"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LongTerm;
