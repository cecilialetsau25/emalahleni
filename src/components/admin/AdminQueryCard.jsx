import React from 'react';
import { format } from 'date-fns';
import { Clock, CheckCircle2, Wrench, User, MapPin, Phone, Calendar, AlertTriangle, UserPlus, TrendingUp, Hash, Shield } from 'lucide-react';
import { Card, CardContent, Badge, Button } from '../ui-minimal';
import { calculateEscalation } from '../utils/escalationHelper';
import EscalationActions from './EscalationActions';

const statusConfig = {
    pending: { label: 'PENDING', color: 'bg-amber-500/10 text-amber-500 border-amber-500/20', icon: Clock },
    assigned: { label: 'ASSIGNED', color: 'bg-blue-500/10 text-blue-500 border-blue-500/20', icon: Shield },
    in_progress: { label: 'ACTIVE', color: 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20', icon: Wrench },
    resolved: { label: 'RESOLVED', color: 'bg-green-500/10 text-green-500 border-green-500/20', icon: CheckCircle2 },
    closed: { label: 'CLOSED', color: 'bg-slate-500/10 text-slate-500 border-white/10', icon: CheckCircle2 },
};

const categoryLabels = {
    power_outage: '⚡ Power Outage',
    meter_fault: '📟 Meter Fault',
    cable_damage: '🔌 Cable Damage',
    new_connection: '🆕 New Connection',
    billing_issue: '📄 Billing Issue',
    other: '❓ Other',
};

const priorityConfig = {
    low: { label: 'LOW', color: 'bg-slate-500/10 text-slate-400 border-white/10' },
    medium: { label: 'MEDIUM', color: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
    high: { label: 'HIGH', color: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
    emergency: { label: 'EMERGENCY', color: 'bg-red-500/10 text-red-500 border-red-500/20' },
};

export default function AdminQueryCard({ query, onAssign, isCompleted, escalationRules = [], onUpdate }) {
    const status = statusConfig[query.status] || statusConfig.pending;
    const StatusIcon = status.icon;
    const priority = priorityConfig[query.priority] || priorityConfig.medium;

    const escalationInfo = query.isEscalated !== undefined
        ? query
        : { ...query, ...calculateEscalation(query, escalationRules) };

    const refNo = query.reference_number || `REQ-${query.id?.slice(-6).toUpperCase()}`;

    return (
        <Card className={`bg-white border-slate-200 overflow-hidden transition-all hover:border-slate-300 hover:shadow-lg ${query.priority === 'emergency' && !isCompleted ? 'ring-1 ring-red-500/30' : ''
            } ${escalationInfo.isEscalated && !isCompleted ? 'ring-1 ring-amber-500/30' : ''}`}>
            <CardContent className="p-6">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-6">
                    <div className="space-y-3">
                        <div className="flex items-center gap-3 flex-wrap">
                            <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
                                <Hash className="w-3.5 h-3.5 text-slate-400" />
                                <span className="font-black text-[10px] text-slate-600 tracking-widest">{refNo}</span>
                            </div>
                            <Badge className={`${priority.color} font-black text-[9px] tracking-widest px-3 py-1 rounded-lg border`}>
                                {query.priority === 'emergency' && <AlertTriangle className="w-3 h-3 mr-1.5" />}
                                {priority.label}
                            </Badge>
                            {escalationInfo.isEscalated && !isCompleted && (
                                <Badge className="bg-amber-50 text-amber-600 border-amber-100 font-black text-[9px] tracking-widest px-3 py-1 rounded-lg animate-pulse">
                                    <TrendingUp className="w-3 h-3 mr-1.5" />
                                    ESCALATED {Math.floor(escalationInfo.hoursOverdue)}H
                                </Badge>
                            )}
                        </div>
                        <h3 className="text-xl font-black text-slate-800 tracking-tight">
                            {categoryLabels[query.issueType] || query.issueType || 'Electrical Status Report'}
                        </h3>
                    </div>
                    <Badge className={`${status.color} font-black text-[10px] tracking-[0.2em] px-4 py-2 rounded-xl flex items-center gap-2 border`}>
                        <StatusIcon className="w-3.5 h-3.5" />
                        {status.label}
                    </Badge>
                </div>

                <p className="text-slate-500 text-sm mb-8 leading-relaxed font-medium line-clamp-3">
                    {query.description}
                </p>

                {/* Tactical Data Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
                    <div className="bg-slate-50 border border-slate-100 rounded-[1.5rem] p-5">
                        <p className="text-[9px] text-slate-400 font-black uppercase tracking-[0.2em] mb-4">Origin Information</p>
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-slate-400 border border-slate-200">
                                <User className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="font-black text-slate-800 text-sm tracking-tight">{query.residentName || 'UNIDENTIFIED'}</p>
                                <p className="text-[10px] text-slate-500 font-bold mt-0.5">METER: {query.meterNumber || 'NOT LOGGED'}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-slate-50 border border-slate-100 rounded-[1.5rem] p-5">
                        <p className="text-[9px] text-slate-400 font-black uppercase tracking-[0.2em] mb-4">Tactical Location</p>
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 border border-blue-100">
                                <MapPin className="w-6 h-6" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="font-bold text-slate-700 text-sm truncate">{query.address || 'LOC_REDACTED'}</p>
                                <div className="flex items-center gap-2 mt-1">
                                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.3)]" />
                                    <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Active Sector</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {query.providerName && (
                    <div className="bg-blue-50 rounded-2xl p-4 mb-6 border border-blue-100 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-blue-500 border border-blue-200">
                                <Wrench className="w-5 h-5" />
                            </div>
                            <div>
                                <p className="text-[9px] text-blue-600/60 font-black uppercase tracking-[0.2em]">Deployment Personnel</p>
                                <p className="font-black text-slate-800 text-sm">{query.providerName}</p>
                            </div>
                        </div>
                        <Badge className="bg-blue-600 text-white font-black text-[8px] tracking-widest uppercase">En Route</Badge>
                    </div>
                )}

                <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-6 border-t border-slate-100">
                    <div className="flex items-center gap-2.5 text-[10px] text-slate-400 font-black uppercase tracking-widest">
                        <Calendar className="w-4 h-4 text-slate-400" />
                        <span>LOGGED: {query.createdAt ? format(new Date(query.createdAt), 'dd MMM yyyy • HH:mm') : 'TIME_UNKNOWN'}</span>
                    </div>
                    <div className="flex items-center gap-3 w-full sm:w-auto">
                        {escalationInfo.isEscalated && !isCompleted && (
                            <EscalationActions
                                query={escalationInfo}
                                onAssign={query.status === 'pending' ? onAssign : undefined}
                                onUpdate={onUpdate}
                            />
                        )}
                        {query.status === 'pending' && onAssign && !escalationInfo.isEscalated && (
                            <Button
                                size="lg"
                                onClick={onAssign}
                                className="w-full sm:w-auto h-12 px-8 bg-blue-600 hover:bg-blue-700 text-white font-black text-[10px] uppercase tracking-widest rounded-xl transition-all active:scale-95 shadow-lg shadow-blue-500/20"
                            >
                                <UserPlus className="w-4 h-4 mr-2.5" />
                                Authorize Personnel
                            </Button>
                        )}
                    </div>
                </div>

                {isCompleted && query.resolutionNotes && (
                    <div className="mt-6 p-5 bg-green-50 rounded-[1.5rem] border border-green-100">
                        <div className="flex items-center gap-2 mb-3">
                            <CheckCircle2 className="w-4 h-4 text-green-600" />
                            <p className="text-[10px] font-black text-green-600 uppercase tracking-widest">After Action Report:</p>
                        </div>
                        <p className="text-sm text-slate-600 font-medium leading-relaxed italic">"{query.resolutionNotes}"</p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
