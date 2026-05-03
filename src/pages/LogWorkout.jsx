import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { CheckCircle, Timer, Dumbbell, ChevronDown, ChevronUp, Save, Plus, Minus } from 'lucide-react';
import { format } from 'date-fns';

export default function LogWorkout() {
  const [plans, setPlans] = useState([]);
  const [oneRMs, setOneRMs] = useState([]);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [selectedSession, setSelectedSession] = useState(null);
  const [log, setLog] = useState({ date_completed: format(new Date(), 'yyyy-MM-dd'), duration_minutes: '', notes: '', logged_exercises: [] });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    base44.entities.WorkoutPlan.list('-updated_date', 50).then(setPlans);
    base44.entities.OneRepMax.list('exercise_name', 200).then(setOneRMs);
  }, []);

  const get1RMlbs = (exerciseName) => {
    const match = oneRMs.find(o => o.exercise_name?.toLowerCase() === exerciseName?.toLowerCase());
    if (!match) return null;
    if (match.unit === 'lbs') return match.weight_kg; // stored as lbs in weight_kg field
    return match.weight_kg * 2.20462; // convert kg → lbs
  };

  const calcWeight = (ex) => {
    if (ex.weight_type === 'percentage_1rm' && ex.weight_percentage) {
      const maxLbs = get1RMlbs(ex.exercise_name);
      if (maxLbs) {
        const lbs = Math.round((maxLbs * ex.weight_percentage) / 100 / 5) * 5;
        return `${lbs} lbs (${ex.weight_percentage}% of ${Math.round(maxLbs)} lbs 1RM)`;
      }
      return `${ex.weight_percentage}% of 1RM (set your 1RM in Progress)`;
    }
    if (ex.weight_type === 'fixed_weight') return `${ex.fixed_weight_kg || '?'} lbs`;
    if (ex.weight_type === 'bodyweight') return 'Bodyweight';
    return '—';
  };

  const handlePlanSelect = (planId) => {
    const plan = plans.find(p => p.id === planId);
    setSelectedPlan(plan);
    setSelectedSession(null);
    setLog(l => ({ ...l, plan_id: planId, plan_title: plan?.title || '', logged_exercises: [] }));
  };

  const handleSessionSelect = (session) => {
    setSelectedSession(session);
    const loggedExercises = (session.exercises || []).map(ex => ({
      exercise_name: ex.exercise_name,
      movement_type: ex.movement_type,
      planned_sets: ex.sets,
      sets_completed: Array.from({ length: ex.sets || 1 }, (_, i) => ({
        set_number: i + 1,
        reps_completed: ex.reps || null,
        weight_used_kg: ex.weight_type === 'fixed_weight' ? (ex.fixed_weight_kg || null) :
          ex.weight_type === 'percentage_1rm' && ex.weight_percentage ?
            (() => { const maxLbs = get1RMlbs(ex.exercise_name); return maxLbs ? Math.round((maxLbs * ex.weight_percentage) / 100 / 5) * 5 : null; })() : null,
        duration_seconds: ex.duration_seconds || null,
        completed: false,
      }))
    }));
    setLog(l => ({ ...l, session_name: session.session_name, day: session.day, logged_exercises: loggedExercises }));
  };

  const toggleSet = (exIdx, setIdx) => {
    setLog(l => {
      const exercises = [...l.logged_exercises];
      const sets = [...exercises[exIdx].sets_completed];
      sets[setIdx] = { ...sets[setIdx], completed: !sets[setIdx].completed };
      exercises[exIdx] = { ...exercises[exIdx], sets_completed: sets };
      return { ...l, logged_exercises: exercises };
    });
  };

  const updateSet = (exIdx, setIdx, field, val) => {
    setLog(l => {
      const exercises = [...l.logged_exercises];
      const sets = [...exercises[exIdx].sets_completed];
      sets[setIdx] = { ...sets[setIdx], [field]: val === '' ? null : Number(val) };
      exercises[exIdx] = { ...exercises[exIdx], sets_completed: sets };
      return { ...l, logged_exercises: exercises };
    });
  };

  const handleSave = async () => {
    await base44.entities.WorkoutLog.create(log);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="font-syne text-3xl font-bold text-foreground">Log Workout</h1>
        <p className="text-muted-foreground text-sm mt-1">Record your session and track your performance</p>
      </div>

      {/* Select Plan & Session */}
      <div className="bg-card border border-border rounded-xl p-6 space-y-4">
        <h2 className="font-syne font-bold text-base text-foreground">Session Details</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-foreground block mb-1.5">Date</label>
            <input type="date" value={log.date_completed} onChange={e => setLog(l => ({ ...l, date_completed: e.target.value }))}
              className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>
          <div>
            <label className="text-sm font-medium text-foreground block mb-1.5">Duration (min)</label>
            <input type="number" value={log.duration_minutes} onChange={e => setLog(l => ({ ...l, duration_minutes: e.target.value }))}
              placeholder="e.g. 60"
              className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>
          <div>
            <label className="text-sm font-medium text-foreground block mb-1.5">Workout Plan</label>
            <select value={selectedPlan?.id || ''} onChange={e => handlePlanSelect(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30">
              <option value="">Select a plan</option>
              {plans.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
            </select>
          </div>
          {selectedPlan && (
            <div>
              <label className="text-sm font-medium text-foreground block mb-1.5">Session</label>
              <select value={selectedSession?.day || ''} onChange={e => {
                const s = selectedPlan.weekly_schedule?.find(d => d.day === e.target.value);
                if (s) handleSessionSelect(s);
              }}
                className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30">
                <option value="">Select session</option>
                {(selectedPlan.weekly_schedule || []).map(d => (
                  <option key={d.day} value={d.day}>{d.day} — {d.session_name}</option>
                ))}
              </select>
            </div>
          )}
        </div>
        <div>
          <label className="text-sm font-medium text-foreground block mb-1.5">Notes</label>
          <textarea value={log.notes} onChange={e => setLog(l => ({ ...l, notes: e.target.value }))}
            rows={2} placeholder="How did it feel?"
            className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none" />
        </div>
      </div>

      {/* Exercise logging */}
      {log.logged_exercises.length > 0 && (
        <div className="space-y-4">
          <h2 className="font-syne font-bold text-base text-foreground">Exercises</h2>
          {log.logged_exercises.map((ex, exIdx) => {
            const planned = selectedSession?.exercises?.[exIdx];
            const targetWeight = planned ? calcWeight(planned) : null;
            return (
              <div key={exIdx} className="bg-card border border-border rounded-xl overflow-hidden">
                <div className="flex items-center gap-3 p-4 bg-secondary/40">
                  {ex.movement_type === 'timed' ? <Timer size={16} className="text-muted-foreground" /> : <Dumbbell size={16} className="text-muted-foreground" />}
                  <div>
                    <p className="font-semibold text-sm text-foreground">{ex.exercise_name}</p>
                    {targetWeight && <p className="text-xs text-muted-foreground mt-0.5">Target: {targetWeight}</p>}
                  </div>
                </div>
                <div className="p-4 space-y-2">
                  {ex.sets_completed.map((set, setIdx) => (
                    <div key={setIdx} className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${set.completed ? 'bg-green-50 border border-green-200' : 'bg-secondary'}`}>
                      <button onClick={() => toggleSet(exIdx, setIdx)}
                        className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 transition-colors ${set.completed ? 'bg-green-500 text-white' : 'bg-background border border-border text-muted-foreground hover:bg-green-50'}`}>
                        <CheckCircle size={14} />
                      </button>
                      <span className="text-xs font-medium text-muted-foreground w-10">Set {set.set_number}</span>
                      {ex.movement_type === 'reps' ? (
                        <>
                          <div className="flex items-center gap-1">
                            <input type="number" value={set.reps_completed || ''} onChange={e => updateSet(exIdx, setIdx, 'reps_completed', e.target.value)}
                              placeholder="reps"
                              className="w-16 px-2 py-1 text-sm border border-border rounded bg-background focus:outline-none focus:ring-1 focus:ring-primary/30 text-center" />
                            <span className="text-xs text-muted-foreground">reps</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <input type="number" value={set.weight_used_kg || ''} onChange={e => updateSet(exIdx, setIdx, 'weight_used_kg', e.target.value)}
                              placeholder="lbs"
                              className="w-16 px-2 py-1 text-sm border border-border rounded bg-background focus:outline-none focus:ring-1 focus:ring-primary/30 text-center" />
                            <span className="text-xs text-muted-foreground">lbs</span>
                          </div>
                        </>
                      ) : (
                        <div className="flex items-center gap-1">
                          <input type="number" value={set.duration_seconds || ''} onChange={e => updateSet(exIdx, setIdx, 'duration_seconds', e.target.value)}
                            placeholder="sec"
                            className="w-16 px-2 py-1 text-sm border border-border rounded bg-background focus:outline-none focus:ring-1 focus:ring-primary/30 text-center" />
                          <span className="text-xs text-muted-foreground">sec</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {(log.logged_exercises.length > 0 || log.date_completed) && (
        <div className="flex justify-end">
          <button onClick={handleSave}
            className="flex items-center gap-2 px-6 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors">
            <Save size={15} /> {saved ? 'Saved!' : 'Save Workout'}
          </button>
        </div>
      )}
    </div>
  );
}