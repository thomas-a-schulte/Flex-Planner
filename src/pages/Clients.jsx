import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Users, ClipboardList, ChevronRight, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Clients() {
  const [plans, setPlans] = useState([]);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviting, setInviting] = useState(false);
  const [inviteMsg, setInviteMsg] = useState('');

  useEffect(() => {
    base44.entities.WorkoutPlan.list('-created_date', 100).then(setPlans);
  }, []);

  // Group client plans by client email
  const clientPlans = plans.filter(p => p.assigned_to);
  const clientMap = {};
  clientPlans.forEach(p => {
    if (!clientMap[p.assigned_to]) clientMap[p.assigned_to] = [];
    clientMap[p.assigned_to].push(p);
  });

  const handleInvite = async () => {
    if (!inviteEmail.trim()) return;
    setInviting(true);
    await base44.users.inviteUser(inviteEmail.trim(), 'user');
    setInviteMsg(`Invite sent to ${inviteEmail}`);
    setInviteEmail('');
    setInviting(false);
    setTimeout(() => setInviteMsg(''), 4000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="font-syne text-3xl font-bold text-foreground">Clients</h1>
        <p className="text-muted-foreground text-sm mt-1">Manage your clients and their workout plans</p>
      </div>

      {/* Invite Client */}
      <div className="bg-card border border-border rounded-xl p-6">
        <h2 className="font-syne font-bold text-base text-foreground mb-4">Invite a Client</h2>
        <div className="flex gap-3">
          <input value={inviteEmail} onChange={e => setInviteEmail(e.target.value)}
            placeholder="client@email.com"
            className="flex-1 px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
            onKeyDown={e => e.key === 'Enter' && handleInvite()} />
          <button onClick={handleInvite} disabled={inviting || !inviteEmail.trim()}
            className="flex items-center gap-2 px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors disabled:opacity-50">
            <Plus size={15} /> {inviting ? 'Sending...' : 'Send Invite'}
          </button>
        </div>
        {inviteMsg && <p className="text-sm text-green-600 mt-2">{inviteMsg}</p>}
      </div>

      {/* Client List */}
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-syne font-bold text-base text-foreground">Client Plans</h2>
          <Link to="/plans/new" className="flex items-center gap-1.5 text-sm text-primary font-medium hover:underline">
            <Plus size={14} /> New Client Plan
          </Link>
        </div>

        {Object.keys(clientMap).length === 0 ? (
          <div className="text-center py-10 text-muted-foreground">
            <Users size={36} className="mx-auto mb-3 opacity-25" />
            <p className="font-medium text-sm text-foreground">No client plans yet</p>
            <p className="text-sm mt-1">Create a plan and assign it to a client's email address</p>
          </div>
        ) : (
          <div className="space-y-4">
            {Object.entries(clientMap).map(([email, clientPlanList]) => (
              <div key={email} className="border border-border rounded-xl overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 bg-secondary/40">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                      {email[0].toUpperCase()}
                    </div>
                    <span className="font-semibold text-sm text-foreground">{email}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">{clientPlanList.length} plan{clientPlanList.length !== 1 ? 's' : ''}</span>
                </div>
                <div className="divide-y divide-border">
                  {clientPlanList.map(plan => (
                    <div key={plan.id} className="flex items-center justify-between px-4 py-3 hover:bg-secondary/20 transition-colors">
                      <div className="flex items-center gap-2">
                        <ClipboardList size={14} className="text-muted-foreground" />
                        <span className="text-sm text-foreground">{plan.title}</span>
                        {plan.is_active && <span className="text-xs bg-green-50 text-green-700 px-1.5 py-0.5 rounded-full">Active</span>}
                      </div>
                      <Link to={`/plans/${plan.id}`} className="text-muted-foreground hover:text-primary transition-colors">
                        <ChevronRight size={16} />
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}