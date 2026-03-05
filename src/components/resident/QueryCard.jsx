import React from 'react';
import { format } from 'date-fns';
import { Clock, MapPin, User, Calendar, AlertTriangle, CheckCircle2, Wrench, PlayCircle, ArrowRight, MessageCircle } from 'lucide-react';
import { Card, CardContent, Badge, Button } from '../ui-minimal';

const statusConfig = {
    pending: { label: 'Awaiting Assessment', color: 'bg-amber-500/10 text-amber-500', icon: Clock, border: 'border-amber-500/20' },
    assigned: { label: 'Technician Assigned', color: 'bg-blue-500/10 text-blue-500', icon: User, border: 'border-blue-500/20' },
    in_progress: { label: 'In Progress', color: 'bg-indigo-500/10 text-indigo-400', icon: PlayCircle, border: 'border-indigo-500/20' },
    resolved: { label: 'Mission Resolved', color: 'bg-green-500/10 text-green-500', icon: CheckCircle2, border: 'border-green-500/20' },
    closed: { label: 'Archive Closed', color: 'bg-slate-500/10 text-slate-500', icon: CheckCircle2, border: 'border-slate-500/20' },
};

export default function QueryCard({ query, session, onOpenChat }) {
    const status = statusConfig[query.status] || statusConfig.pending;
    const StatusIcon = status.icon;
    const residentName = session?.name || query.residentName || 'Anonymous Resident';
    const initials = residentName.split(' ').map(n => n[0]).join('').toUpperCase();

    return (
        <Card className="bg-[#121620] border-white/5 hover:border-white/10 transition-all duration-300 rounded-[2rem] overflow-hidden group">
            <CardContent className="p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-3 mb-6">
                    <Badge className="bg-white/5 text-slate-400 border-white/5 px-3 py-1.5 rounded-xl font-mono text-[10px] tracking-widest uppercase">
                        EML-{query.id?.slice(-8).toUpperCase()}
                    </Badge>

                    <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20 px-3 py-1.5 rounded-xl flex items-center gap-2">
                        <AlertTriangle className="w-3 h-3" />
                        <span className="text-[10px] font-black uppercase tracking-widest">High Priority</span>
                    </Badge>

                    <Badge className={`${status.color} ${status.border} border px-3 py-1.5 rounded-xl flex items-center gap-2`}>
                        <StatusIcon className="w-3 h-3" />
                        <span className="text-[10px] font-black uppercase tracking-widest">{status.label}</span>
                    </Badge>
                </div>

                <div className="mb-8">
                    <h4 className="text-2xl font-black text-blue-400 tracking-tight leading-tight mb-3 group-hover:text-white transition-colors">
                        {query.issueType || 'General Fault'}
                    </h4>
                    <p className="text-slate-400 font-medium leading-relaxed line-clamp-2 mb-4">
                        {query.description || 'No detailed description provided.'}
                    </p>
                    <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-[0.1em]">
                        <Calendar className="w-3.5 h-3.5 text-slate-600" />
                        Submitted on {query.createdAt ? format(new Date(query.createdAt), 'dd MMM yyyy') : 'Recently'}
                    </div>
                </div>

                <div className="pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-4 w-full sm:w-auto">
                        <div className="w-10 h-10 rounded-xl bg-indigo-500 flex items-center justify-center text-white font-black text-xs shadow-lg shadow-indigo-500/10">
                            {initials}
                        </div>
                        <div>
                            <p className="text-sm font-black text-white leading-none mb-1">{residentName.toLowerCase()}</p>
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Complaint Owner</p>
                        </div>
                    </div>

                    {['assigned', 'in_progress'].includes(query.status) && (
                        <button
                            onClick={() => onOpenChat(query.id, query.assignedTechnicianName || 'Assigned Technician')}
                            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-500/20"
                        >
                            Chat with Technician
                            <MessageCircle className="w-4 h-4" />
                        </button>
                    )}

                    <button className="w-full sm:w-auto px-6 py-3 rounded-xl border border-white/10 hover:bg-white/5 text-slate-200 font-bold text-sm flex items-center justify-center gap-2 transition-all">
                        View Details
                        <ArrowRight className="w-4 h-4" />
                    </button>
                </div>
            </CardContent>
        </Card>
    );
}
