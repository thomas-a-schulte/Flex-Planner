import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Plus, Pencil, Trash2, TrendingUp, Dumbbell } from 'lucide-react';
import { format } from 'date-fns';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import OneRMModal from '@/components/progress/OneRMModal';

export default function Progress() {
  const [logs, setLogs] = useState([]);
  const [oneRMs, setOneRMs] = useState([]);
  const [showOneRMModal, setShowOneRMModal] = useState(false);
  const [editingOneRM, setEditingOneRM] = useState(null);
  const [selectedExercise, setSelectedExercise] = useState(null);

  const loadLogs = () => base44.entities.WorkoutLog.list('-date_completed', 50).then(setLogs);
  const loadOneRMs = () => base44.entities.OneRepMax.list('exercise_name', 200).then(data => {
    setOneRMs(data);
    if (!selectedExercise && data.length > 0) setSelectedExercise(data[0].exercise_name);
  });

  useEffect(() => { loadLogs(); loadOneRMs(); }, []);

  const handleDeleteOneRM = async (id) => {
    await base44.entities.OneRepMax.delete(id);
    loadOneRMs();
  };

  // Build chart data from logs for selected exercise
  const chartData = logs
    .filter(log => log.logged_exercises?.some(ex => ex.exercise_name === selectedExercise))
    .map(log => {
      const ex = log.logged_exercises.find(e => e.exercise_name === selectedExercise);
      const maxWeight = Math.max(...(ex?.sets_completed || []).map(s => s.weight_used_kg || 0));
      return { date: log.date_completed, weight: maxWeight > 0 ? maxWeight : null };
    })
    .filter(d => d.weight !== null)
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  const exercisesWithData = [...new Set(
    logs.flatMap(l => (l.logged_exercises || []).map(e => e.exercise_name))
  )].filter(Boolean);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="font-syne text-3xl font-bold text-foreground">Progress</h1>
        <p className="text-muted-foreground text-sm mt-1">Track your 1RMs and workout history</p>
      </div>

      {/* 1RM Manager */}
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-syne font-bold text-base text-foreground">1 Rep Maxes</h2>
          <button onClick={() => { setEditingOneRM(null); setShowOneRMModal(true); }}
            className="flex items-center gap-2 text-sm bg-primary text-primary-foreground px-3 py-1.5 rounded-lg font-medium hover:bg-primary/90 transition-colors">
            <Plus size={14} /> Add 1RM
          </button>
        </div>
        {oneRMs.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Dumbbell size={32} className="mx-auto mb-2 opacity-25" />
            <p className="text-sm">No 1RMs entered yet. Add your maxes to see target weights in workouts.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {oneRMs.map(orm => (
              <div key={orm.id} className="bg-secondary rounded-xl p-4 flex items-start justify-between group">
                <div>
                  <p className="font-semibold text-sm text-foreground">{orm.exercise_name}</p>
                  <p className="text-2xl font-bold text-primary mt-1">{Math.round(orm.weight_kg * 2.20462)}<span className="text-sm font-normal text-muted-foreground ml-1">lbs</span></p>
                  {orm.notes && <p className="text-xs text-muted-foreground mt-1">{orm.notes}</p>}
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => { setEditingOneRM(orm); setShowOneRMModal(true); }} className="p-1.5 hover:bg-background rounded text-muted-foreground hover:text-foreground transition-colors">
                    <Pencil size={13} />
                  </button>
                  <button onClick={() => handleDeleteOneRM(orm.id)} className="p-1.5 hover:bg-destructive/10 rounded text-muted-foreground hover:text-destructive transition-colors">
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Workout History Chart */}
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-syne font-bold text-base text-foreground">Weight Progression</h2>
          {exercisesWithData.length > 0 && (
            <select value={selectedExercise || ''} onChange={e => setSelectedExercise(e.target.value)}
              className="px-3 py-1.5 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30">
              {exercisesWithData.map(ex => <option key={ex} value={ex}>{ex}</option>)}
            </select>
          )}
        </div>
        {chartData.length > 1 ? (
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={d => format(new Date(d), 'MMM d')} />
              <YAxis tick={{ fontSize: 11 }} unit="lbs" />
              <Tooltip formatter={val => [`${val} lbs`, 'Max Weight']} labelFormatter={d => format(new Date(d), 'MMM d, yyyy')} />
              <Line type="monotone" dataKey="weight" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-40 text-muted-foreground">
            <div className="text-center">
              <TrendingUp size={32} className="mx-auto mb-2 opacity-25" />
              <p className="text-sm">Log at least 2 workouts with weights to see progression</p>
            </div>
          </div>
        )}
      </div>

      {/* Recent Workout Logs */}
      <div className="bg-card border border-border rounded-xl p-6">
        <h2 className="font-syne font-bold text-base text-foreground mb-4">Workout History</h2>
        {logs.length === 0 ? (
          <p className="text-center text-muted-foreground text-sm py-6">No workouts logged yet</p>
        ) : (
          <div className="space-y-2">
            {logs.map(log => (
              <div key={log.id} className="flex items-center justify-between py-3 border-b border-border last:border-0">
                <div>
                  <p className="font-medium text-sm text-foreground">{log.session_name || log.plan_title || 'Workout'}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {log.date_completed ? format(new Date(log.date_completed), 'EEEE, MMM d yyyy') : ''}
                    {log.duration_minutes ? ` · ${log.duration_minutes} min` : ''}
                    {` · ${(log.logged_exercises || []).length} exercises`}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {(log.logged_exercises || []).reduce((total, ex) =>
                    total + (ex.sets_completed || []).filter(s => s.completed).length, 0
                  ) > 0 && (
                    <span className="text-xs text-green-600 font-medium">
                      {(log.logged_exercises || []).reduce((t, ex) => t + (ex.sets_completed || []).filter(s => s.completed).length, 0)} sets done
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showOneRMModal && (
        <OneRMModal oneRM={editingOneRM} onClose={() => { setShowOneRMModal(false); setEditingOneRM(null); }} onSaved={() => { loadOneRMs(); setShowOneRMModal(false); setEditingOneRM(null); }} />
      )}
    </div>
  );
}