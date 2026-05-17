import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  CheckCircle2, 
  Circle, 
  Trash2, 
  Calendar,
  AlertCircle
} from 'lucide-react';
import api from '../utils/api';

const Goals = () => {
  const [goals, setGoals] = useState([]);
  const [newGoal, setNewGoal] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchGoals();
  }, []);

  const fetchGoals = async () => {
    try {
      const { data } = await api.get('/goals');
      setGoals(data);
    } catch (err) {
      console.error('Error fetching goals:', err);
    }
  };

  const addGoal = async (e) => {
    e.preventDefault();
    if (!newGoal.trim()) return;
    setLoading(true);
    try {
      const { data } = await api.post('/goals', { text: newGoal });
      setGoals([data, ...goals]);
      setNewGoal('');
    } catch (err) {
      console.error('Error adding goal:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleGoal = async (id, completed) => {
    try {
      const { data } = await api.put(`/goals/${id}`, { completed: !completed });
      setGoals(goals.map(g => g._id === id ? data : g));
    } catch (err) {
      console.error('Error toggling goal:', err);
    }
  };

  const deleteGoal = async (id) => {
    try {
      await api.delete(`/goals/${id}`);
      setGoals(goals.filter(g => g._id !== id));
    } catch (err) {
      console.error('Error deleting goal:', err);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 lg:space-y-10">
      <header>
        <h1 className="text-3xl lg:text-4xl font-bold tracking-tight">Today's Goals</h1>
        <p className="text-secondary mt-1 lg:text-lg">Small steps lead to big achievements.</p>
      </header>

      <form onSubmit={addGoal} className="relative group">
        <input
          type="text"
          value={newGoal}
          onChange={(e) => setNewGoal(e.target.value)}
          placeholder="Add a new goal..."
          className="w-full py-4 lg:py-5 px-6 lg:px-8 rounded-2xl lg:rounded-3xl bg-surface border border-border focus:border-white/30 outline-none text-base lg:text-lg transition-all pr-16 lg:pr-24"
        />
        <button
          type="submit"
          disabled={loading || !newGoal.trim()}
          className="absolute right-2 lg:right-3 top-2 lg:top-3 bottom-2 lg:bottom-3 px-4 lg:px-6 rounded-xl lg:rounded-2xl bg-white text-black text-sm lg:text-base font-bold hover:bg-neutral-200 transition-colors disabled:opacity-50"
        >
          {loading ? '...' : 'Add'}
        </button>
      </form>

      <div className="space-y-4">
        <AnimatePresence mode="popLayout">
          {goals.map((goal) => (
            <motion.div
              key={goal._id}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`p-4 lg:p-6 rounded-2xl lg:rounded-3xl border flex items-center gap-4 lg:gap-6 transition-all ${
                goal.completed 
                  ? 'bg-surface/30 border-border/50 opacity-60' 
                  : 'bg-surface border-border hover:border-white/20'
              }`}
            >
              <button 
                onClick={() => toggleGoal(goal._id, goal.completed)}
                className={`transition-colors ${goal.completed ? 'text-green-500' : 'text-secondary hover:text-white'}`}
              >
                {goal.completed ? <CheckCircle2 className="w-6 h-6 lg:w-8 lg:h-8" /> : <Circle className="w-6 h-6 lg:w-8 lg:h-8" />}
              </button>
              
              <div className="flex-1 min-w-0">
                <h3 className={`text-base lg:text-xl font-medium transition-all truncate ${goal.completed ? 'line-through text-secondary' : ''}`}>
                  {goal.text}
                </h3>
                <div className="flex items-center gap-4 mt-1 text-[10px] lg:text-xs text-secondary">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3 h-3 lg:w-4 h-4" />
                    Today
                  </span>
                </div>
              </div>

              <button 
                onClick={() => deleteGoal(goal._id)}
                className="p-2 text-secondary hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all"
              >
                <Trash2 className="w-4 h-4 lg:w-5 h-5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>

        {goals.length === 0 && (
          <div className="text-center py-16 lg:py-20 bg-surface/20 rounded-3xl border border-dashed border-border">
            <div className="inline-flex p-4 rounded-2xl bg-white/5 mb-4">
              <CheckCircle2 className="w-6 h-6 lg:w-8 lg:h-8 text-secondary" />
            </div>
            <h3 className="text-lg lg:text-xl font-medium">All caught up!</h3>
            <p className="text-secondary mt-1 text-sm lg:text-base">Start your day by adding some goals.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Goals;
