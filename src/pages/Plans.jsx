import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Plus, ClipboardList, ChevronRight, Pencil, Trash2, Target } from 'lucide-react';
import { Link } from 'react-router-dom';

const GOAL_LABELS = {
  strength: 'Strength', hypertrophy: 'Hypertrophy', weight_loss: 'Weight Loss',
  endurance: 'Endurance', flexibility: 'Flexibility', general_fitness: 'General Fitness'
};

const GOAL_COLORS = {
  strength: 'bg-blue-50 text-blue-700', hypertrophy: 'bg-purple-50 text-purple-700',
  weight_loss: 'bg-green-50 text-green-700', endurance: 'bg-orange-50 text-orange-700',
  flexibility: 'bg-pink-50 text-pink-700', general_fitness: 'bg-gray-100 text-gray-700',
};

export default function Plans() {
  const [plans, setPlans] = useState([]);

  const load = () => base44.entities.WorkoutPlan.list('-created_date', 50).then(setPlans);
  useEffect(() => { load(); }, []);

  const handleDelete = async (id) => {
    await base44.entities.WorkoutPlan.delete(id);
    load();
  };

  const myPlans = plans.filter(p => !p.assigned_to || !p.created_by_trainer);
  const clientPlans = plans.filter(p => p.assigned_to && p.created_by_trainer);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-syne text-3xl font-bold text-foreground">Workout Plans</h1>
          <p className="text-muted-foreground text-sm mt-1">Build and manage your training programs</p>
        </div>
        <Link to="/plans/new"
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors">
          <Plus size={16} /> New Plan
        </Link>
      </div>

      {plans.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <ClipboardList size={44} className="mx-auto mb-3 opacity-25" />
          <p className="font-semibold text-foreground">No plans yet</p>
          <p className="text-sm mt-1">Create your first workout plan to get started</p>
          <Link to="/plans/new" className="mt-4 inline-flex items-center gap-1.5 text-sm text-primary font-medium hover:underline">
            <Plus size={14} /> Create a plan
          </Link>
        </div>
      ) : (
        <div className="space-y-8">
          {myPlans.length > 0 && (
            <section>
              <h2 className="font-syne font-bold text-base text-foreground mb-3">My Plans</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {myPlans.map(plan => <PlanCard key={plan.id} plan={plan} onDelete={handleDelete} />)}
              </div>
            </section>
          )}
          {clientPlans.length > 0 && (
            <section>
              <h2 className="font-syne font-bold text-base text-foreground mb-3">Client Plans</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {clientPlans.map(plan => <PlanCard key={plan.id} plan={plan} onDelete={handleDelete} />)}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

function PlanCard({ plan, onDelete }) {
  const activeDays = (plan.weekly_schedule || []).filter(d => d.exercises?.length > 0).length;
  const totalExercises = (plan.weekly_schedule || []).reduce((s, d) => s + (d.exercises?.length || 0), 0);

  return (
    <div className="bg-card border border-border rounded-xl p-5 flex flex-col gap-4 group hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <h3 className="font-semibold text-foreground text-base">{plan.title}</h3>
            {plan.is_active && <span className="text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-full font-medium">Active</span>}
          </div>
          {plan.goal && (
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${GOAL_COLORS[plan.goal] || 'bg-secondary text-secondary-foreground'}`}>
              <Target size={10} className="inline mr-1" />{GOAL_LABELS[plan.goal]}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <Link to={`/plans/${plan.id}`} className="p-1.5 hover:bg-secondary rounded-lg text-muted-foreground hover:text-foreground transition-colors">
            <Pencil size={14} />
          </Link>
          <button onClick={() => onDelete(plan.id)} className="p-1.5 hover:bg-destructive/10 rounded-lg text-muted-foreground hover:text-destructive transition-colors">
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {plan.description && <p className="text-sm text-muted-foreground line-clamp-2">{plan.description}</p>}

      <div className="flex items-center justify-between text-xs text-muted-foreground border-t border-border pt-3">
        <span>{activeDays} training days/week</span>
        <span>{totalExercises} exercises</span>
        {plan.duration_weeks && <span>{plan.duration_weeks}wk program</span>}
      </div>

      {plan.assigned_to && (
        <p className="text-xs text-muted-foreground bg-secondary px-3 py-1.5 rounded-lg">Assigned to: {plan.assigned_to}</p>
      )}

      <Link to={`/plans/${plan.id}`}
        className="flex items-center justify-center gap-1.5 text-sm text-primary font-medium hover:bg-accent py-2 rounded-lg transition-colors">
        View Plan <ChevronRight size={14} />
      </Link>
    </div>
  );
}