import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Search, 
  BookOpen, 
  Clock, 
  ChevronRight,
  Edit3,
  X,
  Save,
  Trash2
} from 'lucide-react';
import api from '../utils/api';
import { format } from 'date-fns';

const Blog = () => {
  const [posts, setPosts] = useState([]);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [currentPost, setCurrentPost] = useState({ title: '', content: '', tags: '' });
  const [selectedPost, setSelectedPost] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const { data } = await api.get('/posts');
      setPosts(data);
    } catch (err) {
      console.error('Error fetching posts:', err);
    }
  };

  const handleSave = async () => {
    if (!currentPost.title || !currentPost.content) return;
    setLoading(true);
    try {
      if (currentPost._id) {
        await api.put(`/posts/${currentPost._id}`, currentPost);
      } else {
        await api.post('/posts', currentPost);
      }
      fetchPosts();
      setIsEditorOpen(false);
      setCurrentPost({ title: '', content: '', tags: '' });
    } catch (err) {
      console.error('Error saving post:', err);
    } finally {
      setLoading(false);
    }
  };

  const deletePost = async (id) => {
    if (!window.confirm('Are you sure?')) return;
    try {
      await api.delete(`/posts/${id}`);
      setPosts(posts.filter(p => p._id !== id));
    } catch (err) {
      console.error('Error deleting post:', err);
    }
  };

  return (
    <div className="space-y-8 lg:space-y-10">
      <header className="flex flex-col sm:flex-row justify-between sm:items-end gap-6">
        <div>
          <h1 className="text-3xl lg:text-4xl font-bold tracking-tight">Learning Log</h1>
          <p className="text-secondary mt-1 lg:text-lg">Documenting the journey.</p>
        </div>
        <button
          onClick={() => {
            setCurrentPost({ title: '', content: '', tags: '' });
            setIsEditorOpen(true);
          }}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-white text-black rounded-2xl font-bold hover:bg-neutral-200 transition-all w-full sm:w-fit"
        >
          <Plus className="w-5 h-5" />
          New Entry
        </button>
      </header>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-secondary" />
        <input 
          type="text"
          placeholder="Search logs..."
          className="w-full py-4 pl-12 pr-6 rounded-2xl bg-surface border border-border focus:border-white/30 outline-none transition-all"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
        {posts.map((post) => (
          <motion.article
            key={post._id}
            layout
            className="premium-card rounded-2xl lg:rounded-3xl p-6 lg:p-8 flex flex-col group h-full"
          >
            <div className="flex justify-between items-start mb-6">
              <span className="px-3 py-1 bg-white/5 border border-border rounded-lg text-[10px] font-bold text-secondary uppercase tracking-widest">
                {post.tags || 'Learning'}
              </span>
              <div className="flex gap-1">
                <button 
                  onClick={() => {
                    setCurrentPost(post);
                    setIsEditorOpen(true);
                  }}
                  className="p-2 hover:bg-white/10 rounded-lg text-secondary hover:text-white"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => deletePost(post._id)}
                  className="p-2 hover:bg-red-500/10 rounded-lg text-secondary hover:text-red-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <h2 className="text-xl lg:text-2xl font-bold mb-4 line-clamp-2">{post.title}</h2>
            <p className="text-sm lg:text-base text-secondary line-clamp-3 mb-8 flex-1 leading-relaxed">
              {post.content}
            </p>
            <div className="flex items-center justify-between mt-auto pt-6 border-t border-border">
              <div className="flex items-center gap-2 text-[10px] lg:text-sm text-secondary">
                <Clock className="w-4 h-4" />
                {format(new Date(post.createdAt), 'MMM d, yyyy')}
              </div>
              <button 
                onClick={() => setSelectedPost(post)}
                className="flex items-center gap-1 text-xs lg:text-sm font-bold group-hover:translate-x-1 transition-transform"
              >
                Read <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </motion.article>
        ))}
      </div>

      <AnimatePresence>
        {isEditorOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-6 bg-black/80 backdrop-blur-sm"
          >
            <motion.div
              initial={{ y: '100%', opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: '100%', opacity: 0 }}
              className="w-full max-w-4xl bg-surface border-t sm:border border-border rounded-t-[2.5rem] sm:rounded-[2.5rem] shadow-2xl flex flex-col h-[90vh] sm:h-[85vh] overflow-hidden"
            >
              <div className="p-6 lg:p-8 border-b border-border flex justify-between items-center bg-surface-hover/50">
                <h3 className="text-lg lg:text-xl font-bold flex items-center gap-2">
                  <BookOpen className="w-5 h-5" />
                  {currentPost._id ? 'Edit Log' : 'New Log'}
                </h3>
                <button 
                  onClick={() => setIsEditorOpen(false)}
                  className="p-2 hover:bg-white/5 rounded-xl transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 lg:p-10 space-y-6 lg:space-y-8">
                <div className="space-y-1 lg:space-y-2">
                  <label className="text-[10px] font-bold text-secondary uppercase tracking-widest ml-1">Title</label>
                  <input
                    type="text"
                    value={currentPost.title}
                    onChange={(e) => setCurrentPost({ ...currentPost, title: e.target.value })}
                    placeholder="Title..."
                    className="w-full bg-transparent text-2xl lg:text-4xl font-bold outline-none placeholder:text-white/10"
                  />
                </div>

                <div className="space-y-1 lg:space-y-2">
                  <label className="text-[10px] font-bold text-secondary uppercase tracking-widest ml-1">Tags</label>
                  <input
                    type="text"
                    value={currentPost.tags}
                    onChange={(e) => setCurrentPost({ ...currentPost, tags: e.target.value })}
                    placeholder="React, Backend..."
                    className="w-full bg-white/5 border border-border rounded-xl px-4 py-2.5 lg:py-3 outline-none focus:border-white/20 transition-all text-sm"
                  />
                </div>

                <div className="flex-1 min-h-[300px] flex flex-col space-y-1 lg:space-y-2">
                  <label className="text-[10px] font-bold text-secondary uppercase tracking-widest ml-1">Content</label>
                  <textarea
                    value={currentPost.content}
                    onChange={(e) => setCurrentPost({ ...currentPost, content: e.target.value })}
                    placeholder="What did you learn?"
                    className="flex-1 w-full bg-transparent border-none resize-none outline-none text-base lg:text-xl leading-relaxed placeholder:text-white/10"
                  />
                </div>
              </div>

              <div className="p-6 lg:p-8 border-t border-border flex gap-4 bg-surface-hover/50">
                <button
                  onClick={() => setIsEditorOpen(false)}
                  className="flex-1 lg:flex-none px-8 py-3 rounded-2xl font-bold hover:bg-white/5 transition-all text-sm lg:text-base text-secondary"
                >
                  Discard
                </button>
                <button
                  onClick={handleSave}
                  disabled={loading || !currentPost.title || !currentPost.content}
                  className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-10 py-3 bg-white text-black rounded-2xl font-bold hover:bg-neutral-200 transition-all disabled:opacity-50 text-sm lg:text-base"
                >
                  <Save className="w-5 h-5" />
                  {loading ? '...' : 'Save'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedPost && (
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
                    {selectedPost.tags || 'Learning'}
                  </span>
                  <h3 className="text-xl lg:text-3xl font-bold mt-2 pr-6">
                    {selectedPost.title}
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-secondary mt-1">
                    <Clock className="w-4 h-4" />
                    {format(new Date(selectedPost.createdAt), 'MMMM d, yyyy')}
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedPost(null)}
                  className="p-2 hover:bg-white/5 rounded-xl transition-colors shrink-0"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 lg:p-10">
                <p className="text-base lg:text-lg text-secondary leading-relaxed whitespace-pre-wrap">
                  {selectedPost.content}
                </p>
              </div>

              <div className="p-6 border-t border-border flex justify-end bg-surface-hover/50">
                <button
                  onClick={() => setSelectedPost(null)}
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

export default Blog;
