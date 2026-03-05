import React, { useState } from 'react';
import { db } from '../../firebase/config';
import { doc, updateDoc } from 'firebase/firestore';
import { TrendingUp, AlertTriangle, ArrowUp, UserPlus, Zap } from 'lucide-react';
import { Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, Badge } from '../ui-minimal';
import { getSuggestedPriority } from '../utils/escalationHelper';

export default function EscalationActions({ query, onUpdate, onAssign }) {
    const [processing, setProcessing] = useState(false);

    const handleUpdatePriority = async (newPriority) => {
        setProcessing(true);
        try {
            const queryRef = doc(db, 'queries', query.id);
            await updateDoc(queryRef, {
                priority: newPriority,
                lastEscalationAction: `Priority updated to ${newPriority} via Escalation Terminal`
            });
            if (onUpdate) onUpdate();
        } catch (err) {
            console.error('Error updating priority:', err);
        } finally {
            setProcessing(false);
        }
    };

    const suggestedPriority = getSuggestedPriority(query.priority, query.hoursOverdue);
    const canBoost = suggestedPriority !== query.priority;

    return (
        <DropdownMenu>
            <DropdownMenuTrigger>
                <Button
                    size="sm"
                    variant="outline"
                    className="border-amber-200 text-amber-700 hover:bg-amber-50 rounded-xl shadow-sm"
                    disabled={processing}
                >
                    <TrendingUp className="w-4 h-4 mr-2" />
                    Escalation
                </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="right" className="w-64 p-2">
                <div className="px-2 py-2 mb-1">
                    <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest flex items-center gap-2">
                        <AlertTriangle className="w-3 h-3" />
                        Strategic Dispatch
                    </p>
                </div>

                {query.status === 'pending' && onAssign && (
                    <DropdownMenuItem onClick={onAssign} className="mb-1">
                        <div className="flex items-center gap-3 w-full">
                            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                                <UserPlus className="w-4 h-4" />
                            </div>
                            <div className="flex-1 text-left">
                                <p className="font-bold text-slate-800 text-xs">Immediate Assign</p>
                                <p className="text-[10px] text-slate-500 font-medium">Bypass queue for dispatcher</p>
                            </div>
                        </div>
                    </DropdownMenuItem>
                )}

                {canBoost && (
                    <DropdownMenuItem onClick={() => handleUpdatePriority(suggestedPriority)} className="mb-1">
                        <div className="flex items-center gap-3 w-full">
                            <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600">
                                <ArrowUp className="w-4 h-4" />
                            </div>
                            <div className="flex-1 text-left">
                                <p className="font-bold text-amber-800 text-xs">Boost Priority</p>
                                <p className="text-[10px] text-amber-600 font-medium tracking-tight">System suggests: <span className="font-black uppercase">{suggestedPriority}</span></p>
                            </div>
                        </div>
                    </DropdownMenuItem>
                )}

                {query.priority !== 'emergency' && (
                    <DropdownMenuItem
                        onClick={() => handleUpdatePriority('emergency')}
                        className="group"
                    >
                        <div className="flex items-center gap-3 w-full">
                            <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center text-red-600 group-hover:bg-red-600 group-hover:text-white transition-colors">
                                <Zap className="w-4 h-4" />
                            </div>
                            <div className="flex-1 text-left">
                                <p className="font-bold text-red-700 text-xs">Force Emergency</p>
                                <p className="text-[10px] text-red-500 font-medium">Critical system-wide alert</p>
                            </div>
                        </div>
                    </DropdownMenuItem>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
