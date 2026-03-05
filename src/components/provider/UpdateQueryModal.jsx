import React, { useState } from 'react';
import { db } from '../../firebase/config';
import { doc, updateDoc, addDoc, collection } from 'firebase/firestore';
import { RefreshCw, CheckCircle2, PlayCircle, MessageSquare, Zap, X, AlertCircle } from 'lucide-react';
import { Modal, Button, Badge, Label } from '../ui-minimal';
import { motion, AnimatePresence } from 'framer-motion';

export default function UpdateQueryModal({ query, onClose, onSuccess }) {
    const [status, setStatus] = useState(query.status);
    const [notes, setNotes] = useState('');
    const [loading, setLoading] = useState(false);

    const handleUpdate = async () => {
        setLoading(true);
        try {
            const queryRef = doc(db, 'queries', query.id);

            const updateData = {
                status,
                lastUpdated: new Date().toISOString()
            };

            if (status === 'resolved') {
                updateData.resolvedAt = new Date().toISOString();
                updateData.resolutionNotes = notes;
            }

            await updateDoc(queryRef, updateData);

            // Add an operational audit log
            await addDoc(collection(db, `queries/${query.id}/updates`), {
                content: notes || `Status transitioned to ${status.replace('_', ' ')}`,
                status: status,
                createdAt: new Date().toISOString(),
                type: 'provider_action',
                providerId: query.assignedTo || 'terminal-update'
            });

            if (onSuccess) onSuccess();
        } catch (err) {
            console.error('Field update failed:', err);
            alert('Municipal sync failure. Please check connectivity.');
        } finally {
            setLoading(false);
        }
    };

    const statusOptions = [
        { id: 'assigned', label: 'STANDBY / ASSIGNED', desc: 'Awaiting deployment', icon: RefreshCw, color: 'text-blue-500', bg: 'bg-blue-50' },
        { id: 'in_progress', label: 'FIELD OPERATIONS', desc: 'Work currently ongoing', icon: PlayCircle, color: 'text-orange-500', bg: 'bg-orange-50' },
        { id: 'resolved', label: 'WORK COMPLETED', desc: 'Issue fully rectified', icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-50' }
    ];

    return (
        <Modal isOpen={true} onClose={onClose} className="max-w-xl p-0 overflow-hidden rounded-[2rem] border-0 shadow-2xl">
            {/* Header section */}
            <div className="bg-white p-8 relative overflow-hidden border-b border-gray-100">
                <div className="h-[6px] w-full bg-[#F59E0B] absolute top-0 left-0" />
                <div className="absolute top-0 right-0 p-8 opacity-5">
                    <Zap className="w-32 h-32 -mr-8 -mt-8 text-orange-600" />
                </div>
                <div className="flex items-center justify-between mb-4 relative z-10">
                    <Badge className="bg-orange-50 text-orange-600 border-orange-100 font-bold text-[10px] tracking-widest px-3">
                        FIELD OPERATIONS TERMINAL
                    </Badge>
                    <button onClick={onClose} className="p-2 hover:bg-slate-50 rounded-full transition-colors text-slate-400">
                        <X className="w-5 h-5" />
                    </button>
                </div>
                <h2 className="text-3xl font-bold text-slate-800 tracking-tight relative z-10">{query.issueType || 'Job Update'}</h2>
                <div className="flex items-center gap-2 mt-2 relative z-10">
                    <span className="text-slate-400 font-bold text-[10px] uppercase tracking-widest">REFERENCE ID:</span>
                    <span className="text-orange-600 font-bold text-[10px] uppercase tracking-widest">{query.reference_number || query.id?.slice(-8).toUpperCase()}</span>
                </div>
            </div>

            <div className="p-8 space-y-8 bg-white">
                <div className="space-y-4">
                    <Label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Select Operational Status</Label>
                    <div className="grid grid-cols-1 gap-3">
                        {statusOptions.map(option => (
                            <button
                                key={option.id}
                                onClick={() => setStatus(option.id)}
                                className={`flex items-center gap-4 p-5 rounded-2xl border-2 transition-all duration-300 text-left group
                                    ${status === option.id ? 'border-orange-500 bg-orange-50/30' : 'border-slate-100 hover:border-slate-200 bg-white'}
                                `}
                            >
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105 ${option.bg} ${option.color}`}>
                                    <option.icon className="w-6 h-6" />
                                </div>
                                <div className="flex-1">
                                    <p className={`font-bold tracking-tight text-sm ${status === option.id ? 'text-slate-800' : 'text-slate-500'}`}>{option.label}</p>
                                    <p className="text-[10px] text-slate-400 font-medium uppercase tracking-tight">{option.desc}</p>
                                </div>
                                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${status === option.id ? 'border-orange-500' : 'border-slate-200'}`}>
                                    {status === option.id && <div className="w-2.5 h-2.5 rounded-full bg-orange-500" />}
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                <div className="space-y-3">
                    <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Field Reports / Observations</Label>
                    <div className="relative group">
                        <textarea
                            className="w-full p-6 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:ring-4 focus:ring-orange-500/5 focus:border-orange-500 outline-none transition-all placeholder:text-slate-300 font-medium text-slate-700 text-sm h-36 resize-none"
                            placeholder="Detail technician findings, required materials, or completion report..."
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                        />
                        <div className="absolute bottom-4 right-4 text-slate-300">
                            <MessageSquare className="w-5 h-5" />
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-4 pt-2">
                    <Button variant="outline" className="flex-1 h-14 rounded-xl font-bold border-slate-100 text-slate-400 hover:text-slate-600 hover:bg-slate-50 uppercase text-[10px] tracking-widest" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button
                        disabled={loading}
                        onClick={handleUpdate}
                        className="flex-1 h-14 bg-orange-500 text-white rounded-xl font-bold shadow-lg shadow-orange-500/20 text-xs uppercase tracking-widest transition-transform active:scale-95 flex items-center justify-center gap-2 group"
                    >
                        {loading ? <RefreshCw className="w-5 h-5 animate-spin" /> : (
                            <><Zap className="w-4 h-4" /> Commit Data</>
                        )}
                    </Button>
                </div>

                <div className="flex items-start gap-3 bg-amber-50 rounded-xl p-4 border border-amber-100">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <p className="text-[10px] font-bold text-amber-700 uppercase leading-relaxed tracking-tight">
                        OPERATIONAL NOTICE: Status changes are recorded for municipal audit and citizen notification.
                    </p>
                </div>
            </div>
        </Modal>
    );
}
