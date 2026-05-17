import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Flame, 
  TrendingUp, 
  CheckCircle2, 
  Clock, 
  Calendar,
  ChevronRight,
  BookOpen,
  Edit3
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import api from '../utils/api';
import { format } from 'date-fns';

const CustomizedDot = (props) => {
  const { cx, cy, payload } = props;
  if (!payload) return null;

  // If value is > 100 (indicates long-term goal completion milestone), show a glowing green milestone dot!
  if (payload.value > 100) {
    return (
      <g key={payload.name}>
        <circle cx={cx} cy={cy} r={10} fill="#22c55e" fillOpacity={0.2} />
        <circle cx={cx} cy={cy} r={5} fill="#22c55e" stroke="#ffffff" strokeWidth={1.5} />
      </g>
    );
  }
  return null;
};

const Dashboard = () => {
  const [stats, setStats] = useState({
    streak: 0,
    completedToday: 0,
    totalGoals: 0,
    activityData: []
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.get('/activity/stats');
        setStats(data);
      } catch (err) {
        console.error('Error fetching stats:', err);
      }
    };
    fetchStats();
  }, []);

  const maxChartValue = Math.max(100, ...(stats.activityData || []).map(d => d.value || 0));

  const cards = [
    { 
      label: 'Current Streak', 
      value: `${stats.streak} Days`, 
      icon: Flame, 
      color: 'text-orange-500',
      bg: 'bg-orange-500/10'
    },
    { 
      label: 'Today\'s Progress', 
      value: `${stats.completedToday}/${stats.totalGoals}`, 
      icon: CheckCircle2, 
      color: 'text-green-500',
      bg: 'bg-green-500/10'
    },
    { 
      label: 'Completion Rate', 
      value: `${stats.totalGoals ? Math.round((stats.completedToday / stats.totalGoals) * 100) : 0}%`, 
      icon: TrendingUp, 
      color: 'text-blue-500',
      bg: 'bg-blue-500/10'
    },
    { 
      label: 'Status', 
      value: stats.completedToday === stats.totalGoals && stats.totalGoals > 0 ? 'Peak' : 'Active', 
      icon: Clock, 
      color: 'text-purple-500',
      bg: 'bg-purple-500/10'
    },
  ];

  return (
    <div className="space-y-6 lg:space-y-10">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl lg:text-4xl font-bold tracking-tight">Welcome back</h1>
          <p className="text-secondary mt-1 text-base lg:text-lg">Here's how your day is looking so far.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-surface border border-border rounded-xl text-xs lg:text-sm font-medium w-fit">
          <Calendar className="w-4 h-4 text-secondary" />
          {format(new Date(), 'EEEE, MMMM do')}
        </div>
      </header>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        {cards.map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-4 lg:p-6 premium-card rounded-2xl lg:rounded-3xl"
          >
            <div className={`w-10 h-10 lg:w-12 lg:h-12 rounded-xl lg:rounded-2xl ${card.bg} flex items-center justify-center mb-3 lg:mb-4`}>
              <card.icon className={`w-5 h-5 lg:w-6 lg:h-6 ${card.color}`} />
            </div>
            <p className="text-secondary text-[10px] lg:text-xs font-bold uppercase tracking-wider">{card.label}</p>
            <h3 className="text-lg lg:text-2xl font-bold mt-1">{card.value}</h3>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-1 gap-6 lg:gap-8">
        <div className="lg:col-span-2 premium-card rounded-2xl lg:rounded-3xl p-6 lg:p-8">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-8">
            <h3 className="text-lg lg:text-xl font-bold">Activity Progress</h3>
            <div className="text-xs text-secondary bg-white/5 px-3 py-1.5 rounded-lg border border-border">
              Last 30 Days
            </div>
          </div>
          <div className="h-[250px] lg:h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.activityData}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ffffff" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#ffffff" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#262626" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#a3a3a3', fontSize: 10 }} 
                  dy={10}
                />
                <YAxis domain={[0, maxChartValue]} hide />
                <Tooltip 
                  formatter={(value) => [`${value}%`, 'Completion Rate']}
                  contentStyle={{ 
                    backgroundColor: '#121212', 
                    border: '1px solid #262626',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px'
                  }}
                  itemStyle={{ color: '#fff' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#ffffff" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorValue)" 
                  dot={<CustomizedDot />}
                  activeDot={{ r: 6, fill: '#22c55e', stroke: '#ffffff', strokeWidth: 1.5 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* <div className="space-y-6">
          <div className="premium-card rounded-2xl lg:rounded-3xl p-6">
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              Latest Learnings
            </h3>
            <div className="space-y-4">
              {stats.activityData?.length === 0 ? (
                <p className="text-sm text-secondary py-4 text-center">No logs found yet.</p>
              ) : (
                [1, 2].map((i) => (
                  <div key={i} className="group cursor-pointer">
                    <p className="text-[10px] text-secondary mb-1">May 12, 2024</p>
                    <h4 className="text-sm font-medium group-hover:text-accent transition-colors">Advanced React Patterns with Hooks</h4>
                    <div className="w-full h-px bg-border mt-4" />
                  </div>
                ))
              )}
              <button className="text-xs font-bold text-secondary hover:text-white flex items-center gap-1 mt-2">
                View all logs <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="premium-card rounded-2xl lg:rounded-3xl p-6 bg-accent/5 border-accent/20">
            <h3 className="font-bold mb-2 flex items-center gap-2 text-sm lg:text-base">
              <Edit3 className="w-4 h-4 lg:w-5 lg:h-5 text-accent" />
              Quick Note
            </h3>
            <textarea 
              placeholder="What's on your mind?"
              className="w-full bg-transparent border-none resize-none outline-none text-sm h-24 placeholder:text-secondary/50"
            />
            <button className="w-full py-2.5 bg-accent text-white rounded-xl text-xs lg:text-sm font-semibold mt-2 hover:opacity-90 transition-opacity">
              Save Note
            </button>
          </div>
        </div> */}
      </div>
    </div>
  );
};

export default Dashboard;
