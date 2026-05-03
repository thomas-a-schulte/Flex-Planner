import { useState } from 'react';
import { X, Search, Dumbbell, Timer, Plus, ChevronDown, ChevronUp } from 'lucide-react';
import { base44 } from '@/api/base44Client';

const CATEGORIES = ['strength','cardio','flexibility','mobility','plyometric','other'];
const MUSCLES = ['chest','back','shoulders','arms','legs','glutes','core','full_body','cardio'];

export default function ExercisePickerModal({ exercises, onPick, onClose, onExerciseCreated }) {
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: '', category: 'strength', muscle_group: 'chest', movement_type: 'reps' });
  const [saving, setSaving] = useState(false);

  const filtered = exercises.filter(e =>
    e.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreate = async () => {
    if (!form.name.trim()) return;
    setSaving(true);
    const created = await base44.entities.Exercise.create(form);
    setSaving(false);
    setShowCreate(false);
    setForm({ name: '', category: 'strength', muscle_group: 'chest', movement_type: 'reps' });
    if (onExerciseCreated) onExerciseCreated(created);
    onPick(created);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-card rounded-2xl border border-border shadow-xl w-full max-w-md flex flex-col max-h-[80vh]">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h3 className="font-syne font-bold text-base text-foreground">Pick an Exercise</h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground"><X size={18} /></button>
        </div>

        <div className="p-3 border-b border-border">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search exercises..."
              className="w-full pl-8 pr-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>
        </div>

        <div className="overflow-y-auto flex-1 p-2">
          {filtered.length === 0 ? (
            <p className="text-center text-muted-foreground text-sm py-6">No exercises found</p>
          ) : (
            filtered.map(ex => (
              <button key={ex.id} onClick={() => onPick(ex)}
                className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-secondary rounded-lg transition-colors text-left">
                <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center flex-shrink-0">
                  {ex.movement_type === 'timed' ? <Timer size={14} className="text-accent-foreground" /> : <Dumbbell size={14} className="text-accent-foreground" />}
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{ex.name}</p>
                  <p className="text-xs text-muted-foreground">{ex.category} · {ex.muscle_group}</p>
                </div>
              </button>
            ))
          )}
        </div>

        {/* Create new exercise section */}
        <div className="border-t border-border">
          <button onClick={() => setShowCreate(v => !v)}
            className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-primary hover:bg-accent transition-colors">
            <span className="flex items-center gap-2"><Plus size={15} /> Create New Exercise</span>
            {showCreate ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>

          {showCreate && (
            <div className="px-4 pb-4 space-y-3">
              <input value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))}
                placeholder="Exercise name *"
                className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30" />
              <div className="grid grid-cols-2 gap-2">
                <select value={form.category} onChange={e => setForm(f => ({...f, category: e.target.value}))}
                  className="px-2 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30">
                  {CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                </select>
                <select value={form.muscle_group} onChange={e => setForm(f => ({...f, muscle_group: e.target.value}))}
                  className="px-2 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30">
                  {MUSCLES.map(m => <option key={m} value={m}>{m.replace('_',' ').replace(/\b\w/g, l => l.toUpperCase())}</option>)}
                </select>
              </div>
              <div className="flex gap-2">
                {['reps','timed'].map(t => (
                  <button key={t} onClick={() => setForm(f => ({...f, movement_type: t}))}
                    className={`flex-1 py-1.5 text-sm rounded-lg border font-medium transition-colors ${form.movement_type === t ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:bg-secondary'}`}>
                    {t === 'reps' ? 'Reps' : 'Timed'}
                  </button>
                ))}
              </div>
              <button onClick={handleCreate} disabled={saving || !form.name.trim()}
                className="w-full py-2 text-sm bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors disabled:opacity-50">
                {saving ? 'Creating...' : 'Create & Add'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}