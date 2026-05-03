import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Plus, Pencil, Trash2, ChevronDown, ChevronUp } from 'lucide-react';

export default function OneRMSection() {
  const [oneRMs, setOneRMs] = useState([]);
  const [exercises, setExercises] = useState([]);
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(null); // null = not editing, {} = new, orm = edit
  const [form, setForm] = useState({ exercise_name: '', weight_kg: '', unit: 'kg', notes: '' });

  useEffect(() => {
    base44.entities.OneRepMax.list('exercise_name', 200).then(setOneRMs);
    base44.entities.Exercise.list('name', 200).then(setExercises);
  }, []);

  const openNew = () => {
    setForm({ exercise_name: '', weight_kg: '', unit: 'kg', notes: '' });
    setEditing({});
    setExpanded(true);
  };

  const openEdit = (orm) => {
    setForm({ exercise_name: orm.exercise_name, weight_kg: orm.weight_kg, unit: orm.unit || 'kg', notes: orm.notes || '' });
    setEditing(orm);
  };

  const handleSave = async () => {
    if (!form.exercise_name || !form.weight_kg) return;
    const data = { ...form, weight_kg: Number(form.weight_kg) };
    if (editing?.id) {
      await base44.entities.OneRepMax.update(editing.id, data);
    } else {
      await base44.entities.OneRepMax.create(data);
    }
    setEditing(null);
    base44.entities.OneRepMax.list('exercise_name', 200).then(setOneRMs);
  };

  const handleDelete = async (id) => {
    await base44.entities.OneRepMax.delete(id);
    setOneRMs(prev => prev.filter(o => o.id !== id));
  };

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden">
      <button
        onClick={() => setExpanded(v => !v)}
        className="w-full flex items-center justify-between px-6 py-4 hover:bg-secondary/30 transition-colors"
      >
        <div className="flex items-center gap-3">
          <h2 className="font-syne font-bold text-base text-foreground">1 Rep Maxes</h2>
          <span className="text-xs text-muted-foreground bg-secondary px-2 py-0.5 rounded-full">
            {oneRMs.length} saved
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Used for % 1RM weight calculations</span>
          {expanded ? <ChevronUp size={16} className="text-muted-foreground" /> : <ChevronDown size={16} className="text-muted-foreground" />}
        </div>
      </button>

      {expanded && (
        <div className="px-6 pb-6 space-y-4 border-t border-border pt-4">
          {/* Existing 1RMs */}
          {oneRMs.length > 0 && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {oneRMs.map(orm => (
                <div key={orm.id} className="bg-secondary rounded-lg px-3 py-2.5 flex items-center justify-between group">
                  <div>
                    <p className="text-sm font-medium text-foreground">{orm.exercise_name}</p>
                    <p className="text-base font-bold text-primary">{Math.round(orm.weight_kg * 2.20462)}<span className="text-xs font-normal text-muted-foreground ml-1">lbs</span></p>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openEdit(orm)} className="p-1 hover:bg-background rounded text-muted-foreground hover:text-foreground transition-colors">
                      <Pencil size={12} />
                    </button>
                    <button onClick={() => handleDelete(orm.id)} className="p-1 hover:bg-destructive/10 rounded text-muted-foreground hover:text-destructive transition-colors">
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Inline form */}
          {editing !== null ? (
            <div className="bg-secondary/50 border border-border rounded-xl p-4 space-y-3">
              <p className="text-sm font-medium text-foreground">{editing?.id ? 'Edit 1RM' : 'Add 1 Rep Max'}</p>
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <select
                    value={form.exercise_name}
                    onChange={e => setForm(f => ({ ...f, exercise_name: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
                  >
                    <option value="">Select exercise...</option>
                    {exercises.map(ex => (
                      <option key={ex.id} value={ex.name}>{ex.name}</option>
                    ))}
                    <option value="__custom__">— Type custom name</option>
                  </select>
                  {form.exercise_name === '__custom__' && (
                    <input
                      value=""
                      onChange={e => setForm(f => ({ ...f, exercise_name: e.target.value }))}
                      placeholder="Exercise name"
                      className="w-full mt-2 px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                  )}
                </div>
                <div>
                  <input
                    type="number"
                    value={form.weight_kg}
                    onChange={e => setForm(f => ({ ...f, weight_kg: e.target.value }))}
                    placeholder="Weight"
                    className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
                <div>
                  <select
                    value={form.unit}
                    onChange={e => setForm(f => ({ ...f, unit: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
                  >
                    <option value="kg">kg</option>
                    <option value="lbs">lbs</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setEditing(null)} className="flex-1 py-2 text-sm border border-border rounded-lg text-muted-foreground hover:bg-secondary transition-colors">Cancel</button>
                <button onClick={handleSave} disabled={!form.exercise_name || form.exercise_name === '__custom__' || !form.weight_kg}
                  className="flex-1 py-2 text-sm bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors disabled:opacity-50">
                  Save
                </button>
              </div>
            </div>
          ) : (
            <button onClick={openNew}
              className="flex items-center gap-2 text-sm text-primary font-medium hover:bg-accent px-3 py-2 rounded-lg transition-colors">
              <Plus size={14} /> Add 1 Rep Max
            </button>
          )}
        </div>
      )}
    </div>
  );
}