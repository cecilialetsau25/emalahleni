import React, { useState } from 'react';
import { db } from '../../firebase/config';
import { doc, updateDoc } from 'firebase/firestore';
import { Loader2, User, Wrench, CheckCircle2, MapPin, Zap } from 'lucide-react';
import { Button, Label, RadioGroup, RadioGroupItem, Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, Badge } from '../ui-minimal';

const specializationLabels = {
    electrical_faults: 'Electrical Faults',
    meter_issues: 'Meter Issues',
    new_connections: 'New Connections',
    maintenance: 'Maintenance',
    general: 'General',
};

const statusColors = {
    available: 'bg-green-100 text-green-700',
    busy: 'bg-amber-100 text-amber-700',
    offline: 'bg-slate-100 text-slate-700',
};

export default function AssignProviderModal({ query, providers, onClose, onSuccess }) {
    const [loading, setLoading] = useState(false);
    const [selectedProvider, setSelectedProvider] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedProvider) return;

        setLoading(true);
        try {
            const provider = providers.find(p => p.id === selectedProvider);

            // Update Query Document
            const queryRef = doc(db, 'queries', query.id);
            await updateDoc(queryRef, {
                status: 'assigned',
                providerId: provider.id,
                providerName: provider.name,
                assignedAt: new Date().toISOString()
            });

            // Update Provider Status in user document
            const providerRef = doc(db, 'users', provider.id);
            await updateDoc(providerRef, {
                status: 'busy',
            });

            onSuccess();
        } catch (err) {
            console.error('Error assigning provider:', err);
            alert('Failed to assign technician. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const availableProviders = providers.filter(p => p.status === 'available');
    const busyProviders = providers.filter(p => p.status === 'busy');

    return (
        <Dialog open={true} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Assign eMalahleni Technician</DialogTitle>
                    <DialogDescription>
                        Reference: REQ-{query.id?.slice(-6).toUpperCase()}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="mt-4">
                    <div className="mb-6 p-4 bg-slate-50 rounded-xl border border-slate-100">
                        <div className="flex items-center gap-2 mb-2">
                            <Zap className="w-4 h-4 text-blue-600" />
                            <p className="text-sm font-bold text-slate-900">
                                {query.issueType || 'Electrical Fault'}
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-slate-400" />
                            <p className="text-xs text-slate-500 font-medium truncate">
                                {query.address || 'Location Hidden'}
                            </p>
                        </div>
                    </div>

                    <Label className="font-black text-[10px] uppercase tracking-widest text-slate-400 mb-4 block">
                        Select On-Field Personnel
                    </Label>

                    <div className="max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                        {providers.length === 0 ? (
                            <div className="text-center py-12 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                                <User className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                                <p className="text-slate-500 font-bold text-sm">No technicians registered</p>
                            </div>
                        ) : (
                            <RadioGroup value={selectedProvider} onValueChange={setSelectedProvider}>
                                {availableProviders.length > 0 && (
                                    <div className="mb-6">
                                        <p className="text-[10px] text-green-600 font-black uppercase tracking-widest mb-3 flex items-center gap-1.5">
                                            <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                                            Ready for Dispatch
                                        </p>
                                        <div className="space-y-2">
                                            {availableProviders.map((provider) => (
                                                <label
                                                    key={provider.id}
                                                    className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 group ${selectedProvider === provider.id
                                                            ? 'border-blue-600 bg-blue-50/50 shadow-md ring-1 ring-blue-100'
                                                            : 'border-slate-100 hover:border-slate-200 bg-white'
                                                        }`}
                                                >
                                                    <RadioGroupItem value={provider.id} />
                                                    <div className="flex-1">
                                                        <p className={`font-bold transition-colors ${selectedProvider === provider.id ? 'text-blue-900' : 'text-slate-800'}`}>
                                                            {provider.name}
                                                        </p>
                                                        <div className="flex items-center gap-2 mt-1">
                                                            <Badge className="bg-white border-slate-200 text-slate-500 font-black">
                                                                <Wrench className="w-3 h-3 mr-1" />
                                                                {specializationLabels[provider.specialization] || provider.specialization}
                                                            </Badge>
                                                            <Badge className={`${statusColors[provider.status]} border-transparent`}>
                                                                {provider.status}
                                                            </Badge>
                                                        </div>
                                                    </div>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {busyProviders.length > 0 && (
                                    <div>
                                        <p className="text-[10px] text-amber-600 font-black uppercase tracking-widest mb-3">Occupied / On-Site</p>
                                        <div className="space-y-2">
                                            {busyProviders.map((provider) => (
                                                <label
                                                    key={provider.id}
                                                    className={`flex items-center gap-4 p-4 rounded-xl border border-slate-100 opacity-60 cursor-pointer grayscale hover:grayscale-0 transition-all ${selectedProvider === provider.id ? 'bg-slate-50 border-slate-300' : 'bg-white'
                                                        }`}
                                                >
                                                    <RadioGroupItem value={provider.id} />
                                                    <div className="flex-1">
                                                        <p className="font-bold text-slate-700">{provider.name}</p>
                                                        <div className="flex items-center gap-2 mt-1">
                                                            <Badge className="bg-slate-50 text-slate-400">
                                                                {specializationLabels[provider.specialization] || provider.specialization}
                                                            </Badge>
                                                        </div>
                                                    </div>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </RadioGroup>
                        )}
                    </div>

                    <div className="flex gap-3 pt-8 mt-6 border-t border-slate-100">
                        <Button type="button" variant="outline" onClick={onClose} className="flex-1 h-12 rounded-xl border-slate-200 shadow-sm">
                            Discard
                        </Button>
                        <Button
                            type="submit"
                            className="flex-1 h-12 bg-blue-600 hover:bg-blue-700 font-bold transition-all shadow-lg shadow-blue-100 rounded-xl"
                            disabled={loading || !selectedProvider}
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                    Dispatching...
                                </>
                            ) : (
                                'Finalize Assignment'
                            )}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
