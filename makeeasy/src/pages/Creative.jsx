import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  PenTool, 
  Feather, 
  Trash2, 
  Edit3, 
  Plus,
  Save,
  X,
  Sparkles,
  Type,
  BookOpen
} from 'lucide-react';
import api from '../utils/api';
import { format } from 'date-fns';

const Creative = () => {
  const [writings, setWritings] = useState([]);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [currentWriting, setCurrentWriting] = useState({ title: '', content: '', type: 'story' });
  const [selectedWriting, setSelectedWriting] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchWritings();
  }, []);

  const fetchWritings = async () => {
    try {
      const { data } = await api.get('/writings');
      setWritings(data);
    } catch (err) {
      console.error('Error fetching writings:', err);
    }
  };

  const handleSave = async () => {
    if (!currentWriting.title || !currentWriting.content) return;
    setLoading(true);
    try {
      if (currentWriting._id) {
        await api.put(`/writings/${currentWriting._id}`, currentWriting);
      } else {
        await api.post('/writings', currentWriting);
      }
      fetchWritings();
      setIsEditorOpen(false);
      setCurrentWriting({ title: '', content: '', type: 'story' });
    } catch (err) {
      console.error('Error saving writing:', err);
    } finally {
      setLoading(false);
    }
  };

  const deleteWriting = async (id) => {
    if (!window.confirm('Delete this piece?')) return;
    try {
      await api.delete(`/writings/${id}`);
      setWritings(writings.filter(w => w._id !== id));
    } catch (err) {
      console.error('Error deleting writing:', err);
    }
  };

  return (
    <div className="space-y-8 lg:space-y-10">
      <header className="flex flex-col sm:flex-row justify-between sm:items-end gap-6">
        <div>
          <h1 className="text-3xl lg:text-4xl font-bold tracking-tight">Creative Sanctuary</h1>
          <p className="text-secondary mt-1 lg:text-lg">Stories and poems.</p>
        </div>
        <button
          onClick={() => {
            setCurrentWriting({ title: '', content: '', type: 'story' });
            setIsEditorOpen(true);
          }}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-white text-black rounded-2xl font-bold hover:bg-neutral-200 transition-all w-full sm:w-fit"
        >
          <Plus className="w-5 h-5" />
          New Piece
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {writings.map((writing) => (
          <motion.div
            key={writing._id}
            layout
            className="premium-card rounded-[2rem] p-6 lg:p-8 relative overflow-hidden group h-[300px] lg:h-[320px] flex flex-col"
          >
            <div className="flex items-center gap-2 mb-6">
              <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border ${
                writing.type === 'poetry' ? 'border-purple-500/30 text-purple-400 bg-purple-500/5' : 'border-blue-500/30 text-blue-400 bg-blue-500/5'
              }`}>
                {writing.type}
              </span>
              <span className="text-[10px] text-secondary/50 uppercase font-bold tracking-widest">
                {format(new Date(writing.updatedAt), 'MMM d, yyyy')}
              </span>
            </div>

            <h3 className="text-xl lg:text-2xl font-bold mb-4 line-clamp-2">{writing.title}</h3>
            <p className="text-sm lg:text-base text-secondary line-clamp-4 leading-relaxed flex-1">
              {writing.content}
            </p>

            <div className="flex gap-2 mt-6 pt-6 border-t border-border/50">
              <button 
                onClick={() => setSelectedWriting(writing)}
                className="flex-1 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2"
              >
                <BookOpen className="w-4 h-4" /> Read
              </button>
              <button 
                onClick={() => {
                  setCurrentWriting(writing);
                  setIsEditorOpen(true);
                }}
                className="py-2 px-3 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2"
              >
                <Edit3 className="w-4 h-4" /> Edit
              </button>
              <button 
                onClick={() => deleteWriting(writing._id)}
                className="p-2 bg-red-500/5 hover:bg-red-500/10 text-red-400 rounded-xl transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {isEditorOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed inset-0 z-[60] bg-background flex flex-col"
          >
            <div className="px-4 lg:px-8 py-4 lg:py-6 border-b border-border flex justify-between items-center bg-surface/30 backdrop-blur-xl">
              <div className="flex items-center gap-2 lg:gap-6">
                <button onClick={() => setIsEditorOpen(false)} className="p-2 hover:bg-white/5 rounded-xl transition-colors">
                  <X className="w-6 h-6" />
                </button>
                <div className="hidden sm:block h-6 w-px bg-border" />
                <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-border scale-90 sm:scale-100">
                  <button 
                    onClick={() => setCurrentWriting({...currentWriting, type: 'story'})}
                    className={`px-3 lg:px-4 py-1.5 rounded-lg text-[10px] lg:text-sm font-bold transition-all ${currentWriting.type === 'story' ? 'bg-white text-black' : 'text-secondary hover:text-white'}`}
                  >
                    Story
                  </button>
                  <button 
                    onClick={() => setCurrentWriting({...currentWriting, type: 'poetry'})}
                    className={`px-3 lg:px-4 py-1.5 rounded-lg text-[10px] lg:text-sm font-bold transition-all ${currentWriting.type === 'poetry' ? 'bg-white text-black' : 'text-secondary hover:text-white'}`}
                  >
                    Poetry
                  </button>
                </div>
              </div>
              <button
                onClick={handleSave}
                disabled={loading || !currentWriting.title || !currentWriting.content}
                className="flex items-center gap-2 px-6 lg:px-8 py-2.5 bg-white text-black rounded-xl text-xs lg:text-sm font-bold hover:bg-neutral-200 transition-all disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                {loading ? '...' : 'Save'}
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              <div className="max-w-4xl mx-auto py-10 lg:py-20 px-6 lg:px-8 space-y-8 lg:space-y-12 text-center lg:text-left">
                <input
                  type="text"
                  value={currentWriting.title}
                  onChange={(e) => setCurrentWriting({ ...currentWriting, title: e.target.value })}
                  placeholder="Title..."
                  className="w-full bg-transparent text-3xl lg:text-6xl font-bold outline-none placeholder:text-white/5 border-none text-center lg:text-left"
                />
                
                <textarea
                  value={currentWriting.content}
                  onChange={(e) => setCurrentWriting({ ...currentWriting, content: e.target.value })}
                  placeholder={currentWriting.type === 'poetry' ? "Write your verses..." : "Write your story..."}
                  className="w-full bg-transparent border-none resize-none outline-none text-lg lg:text-2xl leading-relaxed min-h-[400px] lg:min-h-[500px] placeholder:text-white/5 font-serif"
                  style={{ fontFamily: currentWriting.type === 'poetry' ? 'Georgia, serif' : 'inherit' }}
                />
              </div>
            </div>

            <div className="p-4 lg:p-6 border-t border-border flex justify-center gap-6 lg:gap-10 text-secondary text-[10px] uppercase font-bold tracking-widest">
              <div className="flex items-center gap-2"><Type className="w-3 h-3 lg:w-4 h-4" /> {currentWriting.content.length}</div>
              {/* <div className="flex items-center gap-2"><Sparkles className="w-3 h-3 lg:w-4 h-4" /> Focus Mode</div> */}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedWriting && (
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
                  <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border ${
                    selectedWriting.type === 'poetry' ? 'border-purple-500/30 text-purple-400 bg-purple-500/5' : 'border-blue-500/30 text-blue-400 bg-blue-500/5'
                  }`}>
                    {selectedWriting.type}
                  </span>
                  <h3 className="text-xl lg:text-3xl font-bold mt-2 pr-6">
                    {selectedWriting.title}
                  </h3>
                  <div className="text-[10px] text-secondary/50 uppercase font-bold tracking-widest">
                    {format(new Date(selectedWriting.updatedAt), 'MMMM d, yyyy')}
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedWriting(null)}
                  className="p-2 hover:bg-white/5 rounded-xl transition-colors shrink-0"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 lg:p-10" style={{ fontFamily: selectedWriting.type === 'poetry' ? 'Georgia, serif' : 'inherit' }}>
                <p className={`text-base lg:text-lg text-secondary leading-relaxed whitespace-pre-wrap ${selectedWriting.type === 'poetry' ? 'italic text-center' : ''}`}>
                  {selectedWriting.content}
                </p>
              </div>

              <div className="p-6 border-t border-border flex justify-end bg-surface-hover/50">
                <button
                  onClick={() => setSelectedWriting(null)}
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

export default Creative;
