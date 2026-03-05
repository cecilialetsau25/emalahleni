import React from 'react';
import { format } from 'date-fns';
import { Clock, CheckCircle2, Wrench, User, MapPin, Phone, Calendar, AlertTriangle, PlayCircle, ChevronRight, LayoutGrid, Hash, Shield, MessageCircle, Activity } from 'lucide-react';
import { Card, CardContent, Badge, Button } from '../ui-minimal';

const statusConfig = {
    assigned: { label: 'ASSIGNED', color: 'bg-blue-50 text-blue-600 border-blue-100', icon: Shield },
    in_progress: { label: 'IN PROGRESS', color: 'bg-orange-50 text-orange-600 border-orange-100', icon: PlayCircle },
    resolved: { label: 'RESOLVED', color: 'bg-green-50 text-green-600 border-green-100', icon: CheckCircle2 },
    closed: { label: 'CLOSED', color: 'bg-slate-50 text-slate-500 border-slate-100', icon: CheckCircle2 },
};

const priorityConfig = {
    low: { label: 'LOW PRIORITY', color: 'bg-slate-50 text-slate-400 border-slate-100', bar: 'bg-slate-200' },
    medium: { label: 'MEDIUM PRIORITY', color: 'bg-blue-50 text-blue-600 border-blue-100', bar: 'bg-blue-400' },
    high: { label: 'HIGH PRIORITY', color: 'bg-amber-50 text-amber-600 border-amber-100', bar: 'bg-amber-500' },
    emergency: { label: 'EMERGENCY', color: 'bg-red-50 text-red-600 border-red-100', bar: 'bg-red-500' },
};

export default function ProviderQueryCard({ query, onUpdate, onOpenChat, isCompleted }) {
    const status = statusConfig[query.status] || statusConfig.assigned;
    const StatusIcon = status.icon;
    const priority = priorityConfig[query.priority] || priorityConfig.medium;

    const createdAt = query.createdAt || query.created_date;
    const referenceNumber = query.reference_number || `EML-${query.id?.slice(-8).toUpperCase()}`;
    const residentName = query.residentName || query.resident_name || 'Anonymous Citizen';
    const address = query.address || query.resident_address || 'Location Withheld';
    const phone = query.phone || query.resident_phone;
    const issueType = query.issueType || query.category || 'Maintenance Request';
    const resolutionNotes = query.resolutionNotes || query.resolution_notes;

    const initials = residentName.split(' ').map(n => n[0]).join('').toUpperCase();

    return (
        <Card className={`bg-white border-gray-100 hover:shadow-xl transition-all duration-300 rounded-[2rem] overflow-hidden group border flex shadow-sm ${query.priority === 'emergency' && !isCompleted ? 'ring-1 ring-red-100' : ''
            }`}>
            {/* Priority Sidebar Color */}
            <div className={`w-3 shrink-0 ${priority.bar}`} />

            <CardContent className="p-8 flex-1">
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6 mb-6">
                    <div className="space-y-3">
                        <div className="flex flex-wrap items-center gap-3">
                            <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100">
                                <Hash className="w-3.5 h-3.5 text-slate-400" />
                                <span className="font-bold text-[10px] text-slate-600 tracking-wider">
                                    {referenceNumber}
                                </span>
                            </div>
                            <Badge className={`${priority.color} border px-3 py-1.5 rounded-xl flex items-center gap-2`}>
                                {query.priority === 'emergency' && <AlertTriangle className="w-3 h-3 animate-pulse" />}
                                <span className="font-bold text-[9px] tracking-widest">{priority.label}</span>
                            </Badge>
                        </div>
                        <h4 className="text-2xl font-bold text-slate-800 tracking-tight leading-tight group-hover:text-orange-600 transition-colors">
                            {issueType}
                        </h4>
                    </div>

                    <div className={`${status.color} border flex items-center gap-3 px-5 py-2.5 rounded-2xl shrink-0 h-fit self-start font-bold`}>
                        <StatusIcon className="w-4 h-4" />
                        <span className="text-[10px] tracking-widest">{status.label}</span>
                    </div>
                </div>

                <p className="text-slate-500 font-medium leading-relaxed mb-8 line-clamp-3 text-sm">
                    {query.description || 'Accessing job details from central board...'}
                </p>

                {/* Tactical Intel Grid - Light Style */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                    <div className="bg-[#F8FAFC] rounded-[1.5rem] p-5 border border-slate-100 transition-colors">
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                            Citizen Data
                        </p>
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-slate-200 flex items-center justify-center text-slate-600 font-bold text-xs">
                                {initials}
                            </div>
                            <div className="min-w-0">
                                <p className="text-sm font-bold text-slate-800 truncate mb-1">{residentName}</p>
                                {phone && (
                                    <div className="text-[11px] font-bold text-orange-600 flex items-center gap-1.5">
                                        <Phone className="w-3 h-3" />
                                        {phone}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="bg-[#F8FAFC] rounded-[1.5rem] p-5 border border-slate-100 transition-colors">
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                            Deployment Location
                        </p>
                        <div className="flex items-start gap-4 h-full">
                            <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center text-orange-600 shrink-0">
                                <MapPin className="w-5 h-5" />
                            </div>
                            <p className="text-sm font-medium text-slate-600 leading-relaxed pt-1 line-clamp-2">
                                {address}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-6 border-t border-gray-100">
                    <div className="flex items-center gap-2.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                        <Calendar className="w-4 h-4 text-orange-400" />
                        <span>
                            LOGGED: {createdAt
                                ? format(new Date(createdAt), 'dd MMM yyyy • HH:mm')
                                : 'Sync Pending'}
                        </span>
                    </div>

                    <div className="flex items-center gap-3 w-full sm:w-auto">
                        {onOpenChat && (
                            <Button
                                onClick={() => onOpenChat(query.id, residentName)}
                                variant="outline"
                                className="h-12 px-6 flex-1 sm:flex-none border-indigo-100 text-indigo-600 hover:bg-indigo-50 rounded-xl font-bold text-xs uppercase tracking-widest transition-all flex items-center gap-2"
                            >
                                <MessageCircle className="w-4 h-4" />
                                Chat
                            </Button>
                        )}
                        {!isCompleted && onUpdate && (
                            <Button
                                onClick={() => onUpdate(query)}
                                className="h-12 px-8 flex-1 sm:flex-none bg-orange-500 hover:bg-orange-600 text-white rounded-xl shadow-lg shadow-orange-500/10 font-bold text-xs uppercase tracking-widest transition-all active:scale-95 flex items-center gap-2"
                            >
                                <Activity className="w-4 h-4" />
                                Log Progress
                            </Button>
                        )}
                        {isCompleted && (
                            <Badge className="bg-green-50 text-green-600 border-green-100 font-bold text-[10px] tracking-widest px-4 py-2 rounded-lg">
                                MISSION SECURED
                            </Badge>
                        )}
                    </div>
                </div>

                {isCompleted && resolutionNotes && (
                    <div className="mt-8 p-6 bg-green-50 rounded-2xl border border-green-100 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-10">
                            <CheckCircle2 className="w-12 h-12 text-green-600" />
                        </div>
                        <p className="text-[9px] font-bold text-green-600 uppercase tracking-widest mb-3">Post-Action Report:</p>
                        <p className="text-sm text-slate-600 font-medium leading-relaxed italic">
                            "{resolutionNotes}"
                        </p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
