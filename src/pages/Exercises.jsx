import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Plus, Dumbbell, Search, Pencil, Trash2, Timer } from 'lucide-react';
import ExerciseFormModal from '@/components/exercises/ExerciseFormModal';

const CATEGORIES = ['strength','cardio','flexibility','mobility','plyometric','other'];
const MUSCLES = ['chest','back','shoulders','arms','legs','glutes','core','full_body','cardio'];

export default function Exercises() {
  const [exercises, setExercises] = useState([]);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = () => base44.entities.Exercise.list('name', 200).then(setExercises);
  useEffect(() => { load(); }, []);

  const handleDelete = async (id) => {
    await base44.entities.Exercise.delete(id);
    load();
  };

  const filtered = exercises.filter(e => {
    const matchSearch = e.name.toLowerCase().includes(search.toLowerCase());
    const matchCat = filterCat === 'all' || e.category === filterCat;
    return matchSearch && matchCat;
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-syne text-3xl font-bold text-foreground">Exercises</h1>
          <p className="text-muted-foreground text-sm mt-1">Your exercise library</p>
        </div>
        <button
          onClick={() => { setEditing(null); setShowModal(true); }}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
        >
          <Plus size={16} /> Add Exercise
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search exercises..."
            className="w-full pl-9 pr-4 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>
        <select
          value={filterCat}
          onChange={e => setFilterCat(e.target.value)}
          className="px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
        >
          <option value="all">All Categories</option>
          {CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
        </select>
      </div>

      {/* Exercise grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Dumbbell size={40} className="mx-auto mb-3 opacity-30" />
          <p className="font-medium">No exercises found</p>
          <p className="text-sm mt-1">Add your first exercise to get started</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {filtered.map(ex => (
            <div key={ex.id} className="bg-card border border-border rounded-xl p-4 flex items-start justify-between group">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-accent flex items-center justify-center flex-shrink-0">
                  {ex.movement_type === 'timed' ? <Timer size={16} className="text-accent-foreground" /> : <Dumbbell size={16} className="text-accent-foreground" />}
                </div>
                <div>
                  <p className="font-semibold text-foreground text-sm">{ex.name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    {ex.category && <span className="text-xs bg-secondary text-secondary-foreground px-2 py-0.5 rounded-full">{ex.category}</span>}
                    {ex.muscle_group && <span className="text-xs text-muted-foreground">{ex.muscle_group}</span>}
                  </div>
                  {ex.description && <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{ex.description}</p>}
                </div>
              </div>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => { setEditing(ex); setShowModal(true); }} className="p-1.5 hover:bg-secondary rounded-lg text-muted-foreground hover:text-foreground transition-colors">
                  <Pencil size={14} />
                </button>
                <button onClick={() => handleDelete(ex.id)} className="p-1.5 hover:bg-destructive/10 rounded-lg text-muted-foreground hover:text-destructive transition-colors">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <ExerciseFormModal
          exercise={editing}
          onClose={() => { setShowModal(false); setEditing(null); }}
          onSaved={() => { load(); setShowModal(false); setEditing(null); }}
        />
      )}
    </div>
  );
}