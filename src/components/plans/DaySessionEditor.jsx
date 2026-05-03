import { useState, useEffect } from 'react';
import { Plus, Trash2, Timer, Dumbbell, ChevronDown, ChevronUp } from 'lucide-react';
import ExercisePickerModal from './ExercisePickerModal';
import { base44 } from '@/api/base44Client';

export default function DaySessionEditor({ session, exercises, onChange, onExerciseCreated }) {
  const [showPicker, setShowPicker] = useState(false);
  const [oneRMs, setOneRMs] = useState([]);

  useEffect(() => {
    base44.entities.OneRepMax.list('exercise_name', 200).then(setOneRMs);
  }, []);

  const updateSession = (field, val) => onChange({ ...session, [field]: val });

  const addExercise = (ex) => {
    const newEntry = {
      exercise_id: ex.id,
      exercise_name: ex.name,
      movement_type: ex.movement_type,
      sets: 3,
      reps: ex.movement_type === 'reps' ? 8 : null,
      weight_type: ex.movement_type === 'reps' ? 'percentage_1rm' : 'na',
      weight_percentage: ex.movement_type === 'reps' ? 75 : null,
      fixed_weight_kg: null,
      duration_seconds: ex.movement_type === 'timed' ? 30 : null,
      per_set_config: null,
      notes: '',
    };
    updateSession('exercises', [...(session.exercises || []), newEntry]);
    setShowPicker(false);
  };

  const updateExercise = (idx, field, val) => {
    const updated = session.exercises.map((e, i) => {
      if (i !== idx) return e;
      // '__batch__' allows replacing the whole exercise object at once
      return field === '__batch__' ? val : { ...e, [field]: val };
    });
    updateSession('exercises', updated);
  };

  const removeExercise = (idx) => {
    updateSession('exercises', session.exercises.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="text-sm font-medium text-foreground block mb-1.5">Session Name</label>
        <input value={session.session_name || ''} onChange={e => updateSession('session_name', e.target.value)}
          className="w-full max-w-xs px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
          placeholder="e.g. Upper Body A" />
      </div>

      <div className="space-y-2">
        {(session.exercises || []).map((ex, idx) => (
          <ExerciseRow key={idx} exercise={ex} index={idx} onUpdate={updateExercise} onRemove={removeExercise} oneRMs={oneRMs} />
        ))}
      </div>

      <button onClick={() => setShowPicker(true)}
        className="flex items-center gap-2 text-sm text-primary font-medium hover:bg-accent px-3 py-2 rounded-lg transition-colors">
        <Plus size={15} /> Add Exercise
      </button>

      {showPicker && (
        <ExercisePickerModal exercises={exercises} onPick={addExercise} onClose={() => setShowPicker(false)} onExerciseCreated={onExerciseCreated} />
      )}
    </div>
  );
}

function ExerciseRow({ exercise, index, onUpdate, onRemove, oneRMs }) {
  const get1RMlbs = (name) => {
    const match = oneRMs.find(o => o.exercise_name?.toLowerCase() === name?.toLowerCase());
    if (!match) return null;
    if (match.unit === 'lbs') return match.weight_kg; // stored as lbs in weight_kg field
    return match.weight_kg * 2.20462; // convert kg → lbs
  };

  const calcLbs = (pct, name) => {
    const maxLbs = get1RMlbs(name);
    if (!maxLbs || !pct) return null;
    const raw = (maxLbs * pct) / 100;
    return Math.round(raw / 5) * 5;
  };
  const [customizeSets, setCustomizeSets] = useState(!!exercise.per_set_config);

  const numSets = Number(exercise.sets) || 1;

  const toggleCustomizeSets = () => {
    if (!customizeSets) {
      // Build per_set_config from current defaults
      const configs = Array.from({ length: numSets }, (_, i) => ({
        set_number: i + 1,
        reps: exercise.reps || null,
        weight_percentage: exercise.weight_percentage || null,
        fixed_weight_kg: exercise.fixed_weight_kg || null,
        duration_seconds: exercise.duration_seconds || null,
      }));
      onUpdate(index, 'per_set_config', configs);
    } else {
      onUpdate(index, 'per_set_config', null);
    }
    setCustomizeSets(v => !v);
  };

  const updateSetConfig = (setIdx, field, val) => {
    const updated = (exercise.per_set_config || []).map((s, i) =>
      i === setIdx ? { ...s, [field]: val === '' ? null : Number(val) } : s
    );
    onUpdate(index, 'per_set_config', updated);
  };

  // Keep per_set_config rows in sync when sets count changes
  const handleSetsChange = (val) => {
    const n = Number(val);
    if (!exercise.per_set_config) {
      onUpdate(index, 'sets', n);
      return;
    }
    const existing = exercise.per_set_config;
    let newConfig;
    if (n > existing.length) {
      const last = existing[existing.length - 1] || {};
      const extras = Array.from({ length: n - existing.length }, (_, i) => ({
        set_number: existing.length + i + 1,
        reps: last.reps || exercise.reps || null,
        weight_percentage: last.weight_percentage || exercise.weight_percentage || null,
        fixed_weight_kg: last.fixed_weight_kg || exercise.fixed_weight_kg || null,
        duration_seconds: last.duration_seconds || exercise.duration_seconds || null,
      }));
      newConfig = [...existing, ...extras];
    } else {
      newConfig = existing.slice(0, n).map((s, i) => ({ ...s, set_number: i + 1 }));
    }
    // batch both updates to avoid intermediate re-renders
    const updatedExercise = { ...exercise, sets: n, per_set_config: newConfig };
    onUpdate(index, '__batch__', updatedExercise);
  };

  return (
    <div className="bg-secondary rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {exercise.movement_type === 'timed'
            ? <Timer size={15} className="text-muted-foreground" />
            : <Dumbbell size={15} className="text-muted-foreground" />}
          <span className="font-semibold text-sm text-foreground">{exercise.exercise_name}</span>
          <span className="text-xs text-muted-foreground bg-background px-2 py-0.5 rounded-full">
            {exercise.movement_type === 'timed' ? 'Timed' : 'Reps'}
          </span>
        </div>
        <button onClick={() => onRemove(index)} className="text-muted-foreground hover:text-destructive transition-colors">
          <Trash2 size={14} />
        </button>
      </div>

      {/* Global defaults (hidden when customizing per-set) */}
      {!customizeSets && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <div>
            <label className="text-xs text-muted-foreground block mb-1">Sets</label>
            <input type="number" min={1} value={exercise.sets || ''}
              onChange={e => handleSetsChange(e.target.value)}
              className="w-full px-2 py-1.5 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>

          {exercise.movement_type === 'reps' ? (
            <>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Reps</label>
                <input type="number" min={1} value={exercise.reps || ''}
                  onChange={e => onUpdate(index, 'reps', Number(e.target.value))}
                  className="w-full px-2 py-1.5 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Weight</label>
                <select value={exercise.weight_type || 'percentage_1rm'}
                  onChange={e => onUpdate(index, 'weight_type', e.target.value)}
                  className="w-full px-2 py-1.5 text-xs border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30">
                  <option value="percentage_1rm">% 1RM</option>
                  <option value="fixed_weight">Fixed lbs</option>
                  <option value="bodyweight">Bodyweight</option>
                </select>
              </div>
              <div>
                {exercise.weight_type === 'percentage_1rm' && (
                  <>
                    <label className="text-xs text-muted-foreground block mb-1">% of 1RM</label>
                    <div className="relative">
                      <input type="number" min={1} max={100} value={exercise.weight_percentage || ''}
                        onChange={e => onUpdate(index, 'weight_percentage', Number(e.target.value))}
                        className="w-full px-2 py-1.5 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 pr-6" />
                      <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">%</span>
                    </div>
                    {calcLbs(exercise.weight_percentage, exercise.exercise_name) !== null && (
                      <p className="text-xs text-primary font-medium mt-1">= {calcLbs(exercise.weight_percentage, exercise.exercise_name)} lbs</p>
                    )}
                  </>
                )}
                {exercise.weight_type === 'fixed_weight' && (
                  <>
                    <label className="text-xs text-muted-foreground block mb-1">Weight (lbs)</label>
                    <input type="number" min={0} value={exercise.fixed_weight_kg || ''}
                      onChange={e => onUpdate(index, 'fixed_weight_kg', Number(e.target.value))}
                      className="w-full px-2 py-1.5 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30" />
                  </>
                )}
              </div>
            </>
          ) : (
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Duration (sec)</label>
              <input type="number" min={1} value={exercise.duration_seconds || ''}
                onChange={e => onUpdate(index, 'duration_seconds', Number(e.target.value))}
                className="w-full px-2 py-1.5 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
          )}
        </div>
      )}

      {/* Sets count when customizing */}
      {customizeSets && (
        <div className="w-24">
          <label className="text-xs text-muted-foreground block mb-1">Sets</label>
          <input type="number" min={1} value={exercise.sets || ''}
            onChange={e => handleSetsChange(e.target.value)}
            className="w-full px-2 py-1.5 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30" />
        </div>
      )}

      {/* Per-set customization table */}
      {customizeSets && exercise.per_set_config && (
        <div className="space-y-1.5">
          <div className={`grid gap-2 text-xs text-muted-foreground font-medium px-1 ${
            exercise.movement_type === 'reps' && exercise.weight_type === 'percentage_1rm' ? 'grid-cols-4' :
            exercise.movement_type === 'reps' ? 'grid-cols-3' : 'grid-cols-2'
          }`}>
            <span>Set</span>
            {exercise.movement_type === 'reps' ? (
              <>
                <span>Reps</span>
                <span>{exercise.weight_type === 'percentage_1rm' ? '% 1RM' : exercise.weight_type === 'fixed_weight' ? 'lbs' : ''}</span>
                {exercise.weight_type === 'percentage_1rm' && <span className="text-primary">lbs</span>}
              </>
            ) : <span>Duration (sec)</span>}
          </div>
          {exercise.per_set_config.map((set, si) => {
            const lbs = exercise.weight_type === 'percentage_1rm'
              ? calcLbs(set.weight_percentage ?? exercise.weight_percentage, exercise.exercise_name)
              : null;
            return (
              <div key={si} className={`grid gap-2 items-center ${
                exercise.movement_type === 'reps' && exercise.weight_type === 'percentage_1rm' ? 'grid-cols-4' :
                exercise.movement_type === 'reps' ? 'grid-cols-3' : 'grid-cols-2'
              }`}>
                <span className="text-xs text-muted-foreground pl-1">Set {set.set_number}</span>
                {exercise.movement_type === 'reps' ? (
                  <>
                    <input type="number" min={1} value={set.reps || ''}
                      onChange={e => updateSetConfig(si, 'reps', e.target.value)}
                      className="px-2 py-1.5 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 text-center" />
                    {exercise.weight_type === 'percentage_1rm' && (
                      <input type="number" min={1} max={100} value={set.weight_percentage || ''}
                        onChange={e => updateSetConfig(si, 'weight_percentage', e.target.value)}
                        className="px-2 py-1.5 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 text-center" />
                    )}
                    {exercise.weight_type === 'percentage_1rm' && (
                      <span className={`text-sm font-semibold text-center ${lbs ? 'text-primary' : 'text-muted-foreground'}`}>
                        {lbs ? `${lbs} lbs` : '—'}
                      </span>
                    )}
                    {exercise.weight_type === 'fixed_weight' && (
                      <input type="number" min={0} value={set.fixed_weight_kg || ''}
                        onChange={e => updateSetConfig(si, 'fixed_weight_kg', e.target.value)}
                        className="px-2 py-1.5 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 text-center" />
                    )}
                    {exercise.weight_type === 'bodyweight' && <span className="text-xs text-muted-foreground">Bodyweight</span>}
                  </>
                ) : (
                  <input type="number" min={1} value={set.duration_seconds || ''}
                    onChange={e => updateSetConfig(si, 'duration_seconds', e.target.value)}
                    className="px-2 py-1.5 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 text-center" />
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Toggle customize sets */}
      {exercise.movement_type !== 'na' && (
        <button onClick={toggleCustomizeSets}
          className="flex items-center gap-1.5 text-xs text-primary font-medium hover:bg-accent px-2 py-1 rounded-lg transition-colors">
          {customizeSets ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          {customizeSets ? 'Use same for all sets' : 'Customize per set'}
        </button>
      )}

      <div>
        <label className="text-xs text-muted-foreground block mb-1">Notes</label>
        <input value={exercise.notes || ''} onChange={e => onUpdate(index, 'notes', e.target.value)}
          className="w-full px-2 py-1.5 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
          placeholder="Cues, tempo, etc." />
      </div>
    </div>
  );
}