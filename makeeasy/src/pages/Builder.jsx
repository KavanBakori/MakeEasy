import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, 
  Palette, 
  Plus, 
  Trash2, 
  Layout, 
  Settings,
  Code2,
  Check,
  ChevronRight,
  Monitor,
  X
} from 'lucide-react';
import api from '../utils/api';

const Builder = () => {
  const [components, setComponents] = useState([]);
  const [isCreating, setIsCreating] = useState(false);
  const [newComp, setNewComp] = useState({ 
    name: '', 
    type: 'list', 
    color: '#3b82f6', 
    icon: 'Sparkles' 
  });

  const colors = [
    '#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#ffffff'
  ];

  const types = [
    { id: 'list', label: 'Todo List', description: 'Interactive tasks' },
    { id: 'post', label: 'Blog Theme', description: 'Styled layout' },
    { id: 'stat', label: 'Metric Card', description: 'Data viz' }
  ];

  useEffect(() => {
    fetchComponents();
  }, []);

  const fetchComponents = async () => {
    try {
      const { data } = await api.get('/components');
      setComponents(data);
    } catch (err) {
      console.error('Error fetching components:', err);
    }
  };

  const handleCreate = async () => {
    if (!newComp.name) return;
    try {
      await api.post('/components', newComp);
      fetchComponents();
      setIsCreating(false);
      setNewComp({ name: '', type: 'list', color: '#3b82f6', icon: 'Sparkles' });
    } catch (err) {
      console.error('Error creating component:', err);
    }
  };

  const deleteComponent = async (id) => {
    if (!window.confirm('Delete this module?')) return;
    try {
      await api.delete(`/components/${id}`);
      setComponents(components.filter(c => c._id !== id));
    } catch (err) {
      console.error('Error deleting component:', err);
    }
  };

  return (
    <div className="space-y-8 lg:space-y-10">
      <header className="flex flex-col sm:flex-row justify-between sm:items-end gap-6">
        <div>
          <h1 className="text-3xl lg:text-4xl font-bold tracking-tight">Component Factory</h1>
          <p className="text-secondary mt-1 lg:text-lg">Extend your workspace.</p>
        </div>
        <button
          onClick={() => setIsCreating(true)}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-white text-black rounded-2xl font-bold hover:bg-neutral-200 transition-all w-full sm:w-fit"
        >
          <Plus className="w-5 h-5" />
          Create Module
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
          {components.map((comp) => (
            <motion.div
              key={comp._id}
              layout
              className="premium-card rounded-[2rem] p-6 flex flex-col group border-l-4"
              style={{ borderLeftColor: comp.color }}
            >
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 rounded-xl bg-white/5 border border-border">
                  <Layout className="w-6 h-6" style={{ color: comp.color }} />
                </div>
                <button onClick={() => deleteComponent(comp._id)} className="p-2 hover:bg-red-500/10 rounded-lg text-secondary hover:text-red-400">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <h3 className="text-xl font-bold mb-1">{comp.name}</h3>
              <p className="text-secondary text-[10px] uppercase font-bold tracking-widest">{comp.type} Module</p>
              
              <button className="mt-8 flex items-center justify-between text-secondary text-xs font-bold hover:text-white transition-colors">
                Open Functionality <ChevronRight className="w-4 h-4" />
              </button>
            </motion.div>
          ))}
          
          {components.length === 0 && (
            <div className="col-span-full py-16 lg:py-20 text-center bg-surface/20 rounded-3xl border border-dashed border-border flex flex-col items-center">
              <Code2 className="w-12 h-12 text-secondary/30 mb-4" />
              <h3 className="text-lg lg:text-xl font-bold">No modules yet</h3>
              <p className="text-secondary mt-1 text-sm">Design your first module.</p>
            </div>
          )}
        </div>

        <div className="hidden lg:block space-y-6">
          <div className="premium-card rounded-3xl p-8 sticky top-10">
            <h3 className="text-xl font-bold mb-8 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-accent" />
              Preview
            </h3>
            <div className="p-6 rounded-2xl bg-white/5 border border-border border-l-4" style={{ borderLeftColor: newComp.color }}>
              <div className="flex items-center gap-4 mb-4">
                <div className="p-2 rounded-lg bg-white/5 border border-border">
                  <Layout className="w-5 h-5" style={{ color: newComp.color }} />
                </div>
                <div>
                  <h4 className="font-bold text-sm">{newComp.name || 'Module'}</h4>
                  <p className="text-[10px] text-secondary uppercase font-bold tracking-widest">{newComp.type}</p>
                </div>
              </div>
              <div className="space-y-2 opacity-20">
                <div className="h-2 w-full bg-border rounded-full" />
                <div className="h-2 w-2/3 bg-border rounded-full" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isCreating && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-0 sm:p-6 bg-black/90 backdrop-blur-md"
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="w-full max-w-2xl bg-surface border-t sm:border border-border rounded-t-[2.5rem] sm:rounded-[3rem] p-8 lg:p-12 space-y-8 lg:space-y-10 shadow-2xl overflow-y-auto max-h-[90vh]"
            >
              <div className="flex justify-between items-center">
                <h2 className="text-2xl lg:text-4xl font-bold tracking-tight">New Component</h2>
                <button onClick={() => setIsCreating(false)} className="sm:hidden p-2"><X className="w-6 h-6" /></button>
              </div>
              
              <div className="space-y-6 lg:space-y-8">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-secondary uppercase tracking-widest ml-1">Name</label>
                  <input
                    value={newComp.name}
                    onChange={(e) => setNewComp({...newComp, name: e.target.value})}
                    placeholder="Module Name..."
                    className="w-full bg-transparent text-2xl lg:text-3xl font-bold outline-none border-b border-border pb-2 focus:border-white transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-secondary uppercase tracking-widest ml-1">Type</label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {types.map((t) => (
                      <button
                        key={t.id}
                        onClick={() => setNewComp({...newComp, type: t.id})}
                        className={`p-4 rounded-2xl border text-left transition-all ${
                          newComp.type === t.id 
                            ? 'bg-white text-black border-white' 
                            : 'bg-white/5 border-border hover:border-white/20'
                        }`}
                      >
                        <p className="font-bold text-xs lg:text-sm">{t.label}</p>
                        <p className={`text-[10px] leading-tight ${newComp.type === t.id ? 'text-black/60' : 'text-secondary'}`}>
                          {t.description}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-secondary uppercase tracking-widest ml-1">Color</label>
                  <div className="flex flex-wrap gap-3">
                    {colors.map((c) => (
                      <button
                        key={c}
                        onClick={() => setNewComp({...newComp, color: c})}
                        className="w-8 h-8 lg:w-10 lg:h-10 rounded-full border-2 border-background flex items-center justify-center transition-transform hover:scale-110 shadow-lg"
                        style={{ backgroundColor: c }}
                      >
                        {newComp.color === c && <Check className={`w-4 h-4 lg:w-5 lg:h-5 ${c === '#ffffff' ? 'text-black' : 'text-white'}`} />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  onClick={() => setIsCreating(false)}
                  className="flex-1 py-4 rounded-2xl font-bold hover:bg-white/5 transition-all text-secondary text-sm"
                >
                  Discard
                </button>
                <button
                  onClick={handleCreate}
                  disabled={!newComp.name}
                  className="flex-1 py-4 bg-white text-black rounded-2xl font-bold hover:bg-neutral-200 transition-all disabled:opacity-50 text-sm"
                >
                  Deploy
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Builder;
