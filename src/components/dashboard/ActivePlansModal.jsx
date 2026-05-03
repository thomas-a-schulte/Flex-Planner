import { X, Target, Pencil, Trash2, ChevronRight } from 'lucide-react';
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

export default function ActivePlansModal({ plans, onClose, onDelete }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-card rounded-2xl border border-border shadow-xl w-full max-w-2xl max-h-[80vh] flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div>
            <h2 className="font-syne font-bold text-lg text-foreground">Active Plans</h2>
            <p className="text-sm text-muted-foreground mt-0.5">{plans.length} plan{plans.length !== 1 ? 's' : ''} currently active</p>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 p-6 space-y-4">
          {plans.map(plan => {
            const activeDays = (plan.weekly_schedule || []).filter(d => d.exercises?.length > 0).length;
            const totalExercises = (plan.weekly_schedule || []).reduce((s, d) => s + (d.exercises?.length || 0), 0);
            return (
              <div key={plan.id} className="bg-card border border-border rounded-xl p-5 flex flex-col gap-4 group hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className="font-semibold text-foreground text-base">{plan.title}</h3>
                      <span className="text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-full font-medium">Active</span>
                    </div>
                    {plan.goal && (
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${GOAL_COLORS[plan.goal] || 'bg-secondary text-secondary-foreground'}`}>
                        <Target size={10} className="inline mr-1" />{GOAL_LABELS[plan.goal]}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <Link to={`/plans/${plan.id}`} onClick={onClose} className="p-1.5 hover:bg-secondary rounded-lg text-muted-foreground hover:text-foreground transition-colors">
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

                <Link to={`/plans/${plan.id}`} onClick={onClose}
                  className="flex items-center justify-center gap-1.5 text-sm text-primary font-medium hover:bg-accent py-2 rounded-lg transition-colors">
                  View Plan <ChevronRight size={14} />
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}