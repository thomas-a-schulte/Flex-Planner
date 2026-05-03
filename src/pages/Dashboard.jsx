import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { ClipboardList, Dumbbell, BookOpen, TrendingUp, ChevronRight, CalendarDays } from 'lucide-react';
import { format } from 'date-fns';
import ActivePlansModal from '@/components/dashboard/ActivePlansModal';

const DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

export default function Dashboard() {
  const [plans, setPlans] = useState([]);
  const [logs, setLogs] = useState([]);
  const [user, setUser] = useState(null);
  const [showActivePlans, setShowActivePlans] = useState(false);

  const loadPlans = () => base44.entities.WorkoutPlan.list('-updated_date', 10).then(setPlans);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
    loadPlans().catch(() => {});
    base44.entities.WorkoutLog.list('-date_completed', 5).then(setLogs).catch(() => {});
  }, []);

  const todayName = DAYS[new Date().getDay()];
  const todaySessions = plans.flatMap(p =>
    (p.weekly_schedule || []).filter(d => d.day === todayName).map(d => ({ ...d, planTitle: p.title }))
  );

  const activePlans = plans.filter(p => p.is_active);

  const stats = [
    { label: 'Active Plans', value: activePlans.length, icon: ClipboardList, color: 'text-blue-600', bg: 'bg-blue-50', onClick: () => setShowActivePlans(true) },
    { label: 'Workouts Logged', value: logs.length, icon: BookOpen, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Total Plans', value: plans.length, icon: Dumbbell, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: "Today's Sessions", value: todaySessions.length, icon: CalendarDays, color: 'text-orange-600', bg: 'bg-orange-50' },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="font-syne text-3xl font-bold text-foreground">
          {user ? `Welcome back${user.full_name ? `, ${user.full_name.split(' ')[0]}` : ''}` : 'Welcome back'}
        </h1>
        <p className="text-muted-foreground mt-1">{format(new Date(), 'EEEE, MMMM d')}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color, bg, onClick }) => (
          <div key={label}
            onClick={onClick}
            className={`bg-card rounded-xl border border-border p-5 ${onClick ? 'cursor-pointer hover:shadow-md hover:border-primary/30 transition-all' : ''}`}>
            <div className={`w-9 h-9 rounded-lg ${bg} flex items-center justify-center mb-3`}>
              <Icon size={18} className={color} />
            </div>
            <p className="text-2xl font-bold text-foreground">{value}</p>
            <p className="text-sm text-muted-foreground mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Today's Schedule */}
      <div className="bg-card rounded-xl border border-border p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-syne font-bold text-lg text-foreground">Today — {todayName}</h2>
          <div className="flex items-center gap-3">
            <Link to="/plans/new" className="text-sm bg-primary text-primary-foreground px-3 py-1.5 rounded-lg font-medium hover:bg-primary/90 transition-colors flex items-center gap-1">
              <span>+ New Plan</span>
            </Link>
            <Link to="/plans" className="text-sm text-primary hover:underline flex items-center gap-1">
              View all <ChevronRight size={14} />
            </Link>
          </div>
        </div>
        {todaySessions.length === 0 ? (
          <p className="text-muted-foreground text-sm py-4 text-center">No sessions scheduled for today. Enjoy your rest day! 🎉</p>
        ) : (
          <div className="space-y-3">
            {todaySessions.map((session, i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-secondary rounded-lg">
                <div>
                  <p className="font-semibold text-foreground text-sm">{session.session_name || 'Workout'}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{session.planTitle} · {(session.exercises || []).length} exercises</p>
                </div>
                <Link to="/log" className="text-xs bg-primary text-primary-foreground px-3 py-1.5 rounded-lg font-medium hover:bg-primary/90 transition-colors">
                  Start
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Logs */}
      <div className="bg-card rounded-xl border border-border p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-syne font-bold text-lg text-foreground">Recent Activity</h2>
          <Link to="/progress" className="text-sm text-primary hover:underline flex items-center gap-1">
            View progress <ChevronRight size={14} />
          </Link>
        </div>
        {logs.length === 0 ? (
          <p className="text-muted-foreground text-sm py-4 text-center">No workouts logged yet. Start your first session!</p>
        ) : (
          <div className="space-y-2">
            {logs.slice(0, 5).map(log => (
              <div key={log.id} className="flex items-center justify-between py-3 border-b border-border last:border-0">
                <div>
                  <p className="font-medium text-sm text-foreground">{log.session_name || log.plan_title || 'Workout'}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{log.date_completed ? format(new Date(log.date_completed), 'MMM d, yyyy') : ''}</p>
                </div>
                <div className="flex items-center gap-2">
                  {log.duration_minutes && <span className="text-xs text-muted-foreground">{log.duration_minutes} min</span>}
                  <TrendingUp size={14} className="text-green-500" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showActivePlans && (
        <ActivePlansModal
          plans={activePlans}
          onClose={() => setShowActivePlans(false)}
          onDelete={async (id) => {
            await base44.entities.WorkoutPlan.delete(id);
            loadPlans();
          }}
        />
      )}
    </div>
  );
}