import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { X } from 'lucide-react';

const CATEGORIES = ['strength','cardio','flexibility','mobility','plyometric','other'];
const MUSCLES = ['chest','back','shoulders','arms','legs','glutes','core','full_body','cardio'];

export default function ExerciseFormModal({ exercise, onClose, onSaved }) {
  const [form, setForm] = useState({
    name: exercise?.name || '',
    category: exercise?.category || 'strength',
    muscle_group: exercise?.muscle_group || 'chest',
    movement_type: exercise?.movement_type || 'reps',
    description: exercise?.description || '',
  });

  const handleSave = async () => {
    if (!form.name.trim()) return;
    if (exercise) {
      await base44.entities.Exercise.update(exercise.id, form);
    } else {
      await base44.entities.Exercise.create(form);
    }
    onSaved();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-card rounded-2xl border border-border shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="font-syne font-bold text-lg text-foreground">{exercise ? 'Edit Exercise' : 'Add Exercise'}</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground"><X size={20} /></button>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="text-sm font-medium text-foreground block mb-1.5">Name *</label>
            <input value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))}
              className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
              placeholder="e.g. Back Squat" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium text-foreground block mb-1.5">Category</label>
              <select value={form.category} onChange={e => setForm(f => ({...f, category: e.target.value}))}
                className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30">
                {CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-foreground block mb-1.5">Muscle Group</label>
              <select value={form.muscle_group} onChange={e => setForm(f => ({...f, muscle_group: e.target.value}))}
                className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30">
                {MUSCLES.map(m => <option key={m} value={m}>{m.replace('_', ' ').charAt(0).toUpperCase() + m.replace('_', ' ').slice(1)}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-foreground block mb-1.5">Movement Type</label>
            <div className="flex gap-3">
              {['reps','timed'].map(t => (
                <button key={t} onClick={() => setForm(f => ({...f, movement_type: t}))}
                  className={`flex-1 py-2 text-sm rounded-lg border font-medium transition-colors ${form.movement_type === t ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:bg-secondary'}`}>
                  {t === 'reps' ? 'Reps Based' : 'Timed'}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-foreground block mb-1.5">Description (optional)</label>
            <textarea value={form.description} onChange={e => setForm(f => ({...f, description: e.target.value}))}
              rows={2} placeholder="Notes, cues, technique tips..."
              className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none" />
          </div>
        </div>
        <div className="flex gap-3 p-6 border-t border-border">
          <button onClick={onClose} className="flex-1 py-2 text-sm border border-border rounded-lg text-muted-foreground hover:bg-secondary transition-colors">Cancel</button>
          <button onClick={handleSave} className="flex-1 py-2 text-sm bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors">
            {exercise ? 'Save Changes' : 'Add Exercise'}
          </button>
        </div>
      </div>
    </div>
  );
}