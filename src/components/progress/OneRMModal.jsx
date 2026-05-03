import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { X } from 'lucide-react';

export default function OneRMModal({ oneRM, onClose, onSaved }) {
  const [exercises, setExercises] = useState([]);
  const [form, setForm] = useState({
    exercise_name: oneRM?.exercise_name || '',
    weight_kg: oneRM?.weight_kg || '',
    unit: oneRM?.unit || 'kg',
    notes: oneRM?.notes || '',
  });

  useEffect(() => {
    base44.entities.Exercise.list('name', 200).then(setExercises);
  }, []);

  const handleSave = async () => {
    if (!form.exercise_name.trim() || !form.weight_kg) return;
    const data = { ...form, weight_kg: Number(form.weight_kg) };
    if (oneRM) {
      await base44.entities.OneRepMax.update(oneRM.id, data);
    } else {
      await base44.entities.OneRepMax.create(data);
    }
    onSaved();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-card rounded-2xl border border-border shadow-xl w-full max-w-sm">
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h2 className="font-syne font-bold text-base text-foreground">{oneRM ? 'Edit 1RM' : 'Add 1 Rep Max'}</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground"><X size={18} /></button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="text-sm font-medium text-foreground block mb-1.5">Exercise *</label>
            {exercises.length > 0 ? (
              <select
                value={form.exercise_name}
                onChange={e => setForm(f => ({ ...f, exercise_name: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
              >
                <option value="">Select an exercise...</option>
                {exercises.map(ex => (
                  <option key={ex.id} value={ex.name}>{ex.name}</option>
                ))}
                <option value="__custom__">— Type custom name</option>
              </select>
            ) : null}
            {(form.exercise_name === '__custom__' || (exercises.length === 0)) && (
              <input
                value={form.exercise_name === '__custom__' ? '' : form.exercise_name}
                onChange={e => setForm(f => ({ ...f, exercise_name: e.target.value }))}
                placeholder="e.g. Back Squat"
                className="w-full mt-2 px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium text-foreground block mb-1.5">Weight *</label>
              <input type="number" value={form.weight_kg} onChange={e => setForm(f => ({...f, weight_kg: e.target.value}))}
                placeholder="e.g. 100"
                className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground block mb-1.5">Unit</label>
              <select value={form.unit} onChange={e => setForm(f => ({...f, unit: e.target.value}))}
                className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30">
                <option value="kg">kg</option>
                <option value="lbs">lbs</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-foreground block mb-1.5">Notes (optional)</label>
            <input value={form.notes} onChange={e => setForm(f => ({...f, notes: e.target.value}))}
              placeholder="e.g. Tested on 2024-01-15"
              className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>
        </div>
        <div className="flex gap-3 p-5 border-t border-border">
          <button onClick={onClose} className="flex-1 py-2 text-sm border border-border rounded-lg text-muted-foreground hover:bg-secondary transition-colors">Cancel</button>
          <button onClick={handleSave} className="flex-1 py-2 text-sm bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors">
            {oneRM ? 'Save Changes' : 'Add 1RM'}
          </button>
        </div>
      </div>
    </div>
  );
}