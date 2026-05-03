import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, GripVertical, Timer, Dumbbell, Save } from 'lucide-react';
import DaySessionEditor from '@/components/plans/DaySessionEditor';
import OneRMSection from '@/components/plans/OneRMSection';

const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const GOALS = ['strength','hypertrophy','weight_loss','endurance','flexibility','general_fitness'];

const emptyPlan = {
  title: '',
  description: '',
  goal: 'strength',
  duration_weeks: 8,
  assigned_to: '',
  created_by_trainer: false,
  is_active: true,
  weekly_schedule: [],
};

export default function PlanEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = id === 'new';

  const [plan, setPlan] = useState(emptyPlan);
  const [exercises, setExercises] = useState([]);
  const [saving, setSaving] = useState(false);
  const [activeDay, setActiveDay] = useState(null);

  useEffect(() => {
    base44.entities.Exercise.list('name', 200).then(setExercises);
    if (!isNew) {
      base44.entities.WorkoutPlan.filter({ id }).then(res => {
        if (res[0]) setPlan(res[0]);
      });
    }
  }, [id]);

  const updateField = (field, val) => setPlan(p => ({ ...p, [field]: val }));

  const toggleDay = (day) => {
    const exists = plan.weekly_schedule?.find(d => d.day === day);
    if (exists) {
      setPlan(p => ({ ...p, weekly_schedule: p.weekly_schedule.filter(d => d.day !== day) }));
      if (activeDay === day) setActiveDay(null);
    } else {
      const newDay = { day, session_name: `${day} Workout`, exercises: [] };
      setPlan(p => ({ ...p, weekly_schedule: [...(p.weekly_schedule || []), newDay] }));
      setActiveDay(day);
    }
  };

  const updateDaySession = (day, updatedSession) => {
    setPlan(p => ({
      ...p,
      weekly_schedule: p.weekly_schedule.map(d => d.day === day ? updatedSession : d)
    }));
  };

  const handleSave = async () => {
    if (!plan.title.trim()) return;
    setSaving(true);
    if (isNew) {
      await base44.entities.WorkoutPlan.create(plan);
    } else {
      await base44.entities.WorkoutPlan.update(plan.id, plan);
    }
    setSaving(false);
    navigate('/plans');
  };

  const activeSession = plan.weekly_schedule?.find(d => d.day === activeDay);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/plans')} className="p-2 hover:bg-secondary rounded-lg text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="font-syne text-2xl font-bold text-foreground">{isNew ? 'New Workout Plan' : 'Edit Plan'}</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Build your weekly training schedule</p>
        </div>
      </div>

      {/* Plan Details */}
      <div className="bg-card border border-border rounded-xl p-6 space-y-4">
        <h2 className="font-syne font-bold text-base text-foreground">Plan Details</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="text-sm font-medium text-foreground block mb-1.5">Plan Title *</label>
            <input value={plan.title} onChange={e => updateField('title', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
              placeholder="e.g. 8-Week Strength Block" />
          </div>
          <div>
            <label className="text-sm font-medium text-foreground block mb-1.5">Goal</label>
            <select value={plan.goal} onChange={e => updateField('goal', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30">
              {GOALS.map(g => <option key={g} value={g}>{g.replace(/_/g,' ').replace(/\b\w/g, l => l.toUpperCase())}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-foreground block mb-1.5">Duration (weeks)</label>
            <input type="number" value={plan.duration_weeks} onChange={e => updateField('duration_weeks', Number(e.target.value))}
              className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30" min={1} max={52} />
          </div>
          <div className="sm:col-span-2">
            <label className="text-sm font-medium text-foreground block mb-1.5">Description</label>
            <textarea value={plan.description} onChange={e => updateField('description', e.target.value)}
              rows={2} placeholder="Describe this program..."
              className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none" />
          </div>
          <div>
            <label className="text-sm font-medium text-foreground block mb-1.5">Assign to Client (email)</label>
            <input value={plan.assigned_to} onChange={e => updateField('assigned_to', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
              placeholder="client@email.com (optional)" />
          </div>
          <div className="flex items-center gap-3 pt-5">
            <input type="checkbox" id="trainer-plan" checked={plan.created_by_trainer}
              onChange={e => updateField('created_by_trainer', e.target.checked)}
              className="w-4 h-4 rounded border-border accent-primary" />
            <label htmlFor="trainer-plan" className="text-sm font-medium text-foreground cursor-pointer">Trainer-created plan for client</label>
          </div>
        </div>
      </div>

      <OneRMSection />

      {/* Weekly Schedule */}
      <div className="bg-card border border-border rounded-xl p-6 space-y-4">
        <h2 className="font-syne font-bold text-base text-foreground">Weekly Schedule</h2>
        <p className="text-sm text-muted-foreground">Select training days, then add exercises to each session.</p>
        <div className="flex flex-wrap gap-2">
          {DAYS.map(day => {
            const active = plan.weekly_schedule?.find(d => d.day === day);
            return (
              <button key={day} onClick={() => toggleDay(day)}
                className={`px-4 py-2 text-sm rounded-lg font-medium transition-colors border ${
                  active ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:bg-secondary'
                }`}>
                {day.slice(0,3)}
              </button>
            );
          })}
        </div>

        {/* Day tabs */}
        {plan.weekly_schedule?.length > 0 && (
          <div className="border-t border-border pt-4">
            <div className="flex gap-2 flex-wrap mb-4">
              {plan.weekly_schedule.map(d => (
                <button key={d.day} onClick={() => setActiveDay(d.day)}
                  className={`px-3 py-1.5 text-xs rounded-lg font-medium transition-colors ${
                    activeDay === d.day ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:bg-secondary'
                  }`}>
                  {d.day} <span className="ml-1 opacity-60">({d.exercises?.length || 0})</span>
                </button>
              ))}
            </div>
            {activeSession && (
              <DaySessionEditor
                session={activeSession}
                exercises={exercises}
                onChange={(updated) => updateDaySession(activeDay, updated)}
                onExerciseCreated={(ex) => setExercises(prev => [...prev, ex])}
              />
            )}
          </div>
        )}
      </div>

      <div className="flex justify-end gap-3">
        <button onClick={() => navigate('/plans')} className="px-5 py-2 text-sm border border-border rounded-lg text-muted-foreground hover:bg-secondary transition-colors">Cancel</button>
        <button onClick={handleSave} disabled={saving || !plan.title.trim()}
          className="flex items-center gap-2 px-5 py-2 text-sm bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors disabled:opacity-50">
          <Save size={15} /> {saving ? 'Saving...' : 'Save Plan'}
        </button>
      </div>
    </div>
  );
}