import React, { useState } from 'react';
import { db } from '../../firebase/config';
import { collection, addDoc, updateDoc, deleteDoc, doc, getDocs } from 'firebase/firestore';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Clock, Save, Plus, Trash2, Loader2, AlertCircle, CheckCircle, TrendingUp, Zap } from 'lucide-react';
import { Button, Input, Label, Card, CardContent, CardHeader, CardTitle, CardDescription, Badge, Switch, Alert, AlertDescription, Select, SelectItem } from '../ui-minimal';

const statusOptions = [
    { value: 'pending', label: 'Pending', description: 'Query not yet assigned' },
    { value: 'assigned', label: 'Assigned', description: 'Query assigned but not started' },
    { value: 'in_progress', label: 'In Progress', description: 'Work in progress' },
];

export default function EscalationSettings() {
    const queryClient = useQueryClient();
    const [showAddRule, setShowAddRule] = useState(false);
    const [newRule, setNewRule] = useState({
        status: '',
        threshold_hours: 24,
        auto_priority_boost: true,
        is_active: true,
    });
    const [saveSuccess, setSaveSuccess] = useState(false);

    const { data: rules = [], isLoading } = useQuery({
        queryKey: ['escalationRules'],
        queryFn: async () => {
            const snapshot = await getDocs(collection(db, 'escalationRules'));
            return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        },
    });

    const createRuleMutation = useMutation({
        mutationFn: (ruleData) => addDoc(collection(db, 'escalationRules'), ruleData),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['escalationRules'] });
            setShowAddRule(false);
            setNewRule({ status: '', threshold_hours: 24, auto_priority_boost: true, is_active: true });
            showSuccessMessage();
        },
    });

    const updateRuleMutation = useMutation({
        mutationFn: ({ id, data }) => updateDoc(doc(db, 'escalationRules', id), data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['escalationRules'] });
            showSuccessMessage();
        },
    });

    const deleteRuleMutation = useMutation({
        mutationFn: (id) => deleteDoc(doc(db, 'escalationRules', id)),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['escalationRules'] });
            showSuccessMessage();
        },
    });

    const showSuccessMessage = () => {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
    };

    const handleCreateRule = (e) => {
        e.preventDefault();
        if (!newRule.status) return;
        createRuleMutation.mutate(newRule);
    };

    const handleToggleActive = (rule) => {
        updateRuleMutation.mutate({
            id: rule.id,
            data: { is_active: !rule.is_active },
        });
    };

    const handleUpdateThreshold = (rule, newThreshold) => {
        updateRuleMutation.mutate({
            id: rule.id,
            data: { threshold_hours: newThreshold },
        });
    };

    const handleTogglePriorityBoost = (rule) => {
        updateRuleMutation.mutate({
            id: rule.id,
            data: { auto_priority_boost: !rule.auto_priority_boost },
        });
    };

    const getAvailableStatuses = () => {
        const usedStatuses = rules.map(r => r.status);
        return statusOptions.filter(s => !usedStatuses.includes(s.value));
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-slate-100 italic text-slate-400">
                <Loader2 className="w-10 h-10 animate-spin mb-4 text-blue-500" />
                <p className="font-bold text-xs uppercase tracking-widest">Accessing Escalation Database...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 max-w-4xl mx-auto">
            {saveSuccess && (
                <Alert className="bg-green-50/50 border-green-100 shadow-sm animate-in fade-in slide-in-from-top-4 duration-500">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <AlertDescription className="text-green-800 font-bold">
                        Escalation configuration refined successfully
                    </AlertDescription>
                </Alert>
            )}

            <Card className="border-0 shadow-2xl shadow-slate-200/50 overflow-hidden rounded-3xl">
                <div className="h-2 bg-gradient-to-r from-red-500 via-amber-500 to-amber-600" />
                <CardHeader className="bg-white border-b border-slate-50 p-8">
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle className="flex items-center gap-3 text-2xl font-black tracking-tight text-slate-900">
                                <div className="p-2 bg-red-50 rounded-xl">
                                    <TrendingUp className="w-6 h-6 text-red-600" />
                                </div>
                                Escalation Terminal
                            </CardTitle>
                            <CardDescription className="text-slate-400 font-medium mt-1">
                                Establish time-based SLAs and automated urgency logic
                            </CardDescription>
                        </div>
                        {getAvailableStatuses().length > 0 && (
                            <Button
                                onClick={() => setShowAddRule(!showAddRule)}
                                className={`transition-all rounded-xl h-12 px-6 font-bold shadow-lg ${showAddRule ? 'bg-slate-200 text-slate-600' : 'bg-slate-900 text-white shadow-slate-200'}`}
                            >
                                {showAddRule ? 'Close' : (
                                    <><Plus className="w-5 h-5 mr-2" /> Add Rule</>
                                )}
                            </Button>
                        )}
                    </div>
                </CardHeader>

                <CardContent className="p-8 space-y-8 bg-slate-50/30">
                    {showAddRule && (
                        <Card className="bg-white border-slate-200 shadow-xl shadow-red-100/20 rounded-2xl border-dashed">
                            <CardContent className="p-8">
                                <form onSubmit={handleCreateRule} className="grid md:grid-cols-2 gap-8">
                                    <div className="space-y-4">
                                        <div className="space-y-2">
                                            <Label className="text-[10px] uppercase font-black tracking-widest text-slate-400 ml-1">Monitor Target Status</Label>
                                            <Select
                                                value={newRule.status}
                                                onValueChange={(value) => setNewRule({ ...newRule, status: value })}
                                                placeholder="Select phase to monitor..."
                                            >
                                                {getAvailableStatuses().map((status) => (
                                                    <SelectItem key={status.value} value={status.value}>
                                                        <div className="flex flex-col">
                                                            <span className="font-bold text-slate-800">{status.label} Phase</span>
                                                            <span className="text-[10px] text-slate-400 font-medium">{status.description}</span>
                                                        </div>
                                                    </SelectItem>
                                                ))}
                                            </Select>
                                        </div>

                                        <div className="space-y-2">
                                            <Label className="text-[10px] uppercase font-black tracking-widest text-slate-400 ml-1">Breach Threshold (Hours)</Label>
                                            <div className="relative">
                                                <Input
                                                    type="number"
                                                    min="1"
                                                    value={newRule.threshold_hours}
                                                    onChange={(e) => setNewRule({ ...newRule, threshold_hours: parseInt(e.target.value) })}
                                                    className="pl-12 font-bold text-lg rounded-xl h-14"
                                                    required
                                                />
                                                <Clock className="absolute left-4 top-4 w-6 h-6 text-slate-300" />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-6 flex flex-col justify-between">
                                        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <Label className="font-black text-slate-800">Autonomous Urgency</Label>
                                                    <p className="text-[10px] text-slate-400 font-bold leading-tight mt-1 max-w-[150px]">
                                                        Automatically boost priority level when threshold is breached
                                                    </p>
                                                </div>
                                                <Switch
                                                    checked={newRule.auto_priority_boost}
                                                    onCheckedChange={(checked) => setNewRule({ ...newRule, auto_priority_boost: checked })}
                                                />
                                            </div>
                                        </div>

                                        <Button type="submit" className="w-full h-14 bg-red-600 hover:bg-red-700 text-white font-black rounded-xl shadow-xl shadow-red-100 transition-all text-lg group">
                                            {createRuleMutation.isPending ? <Loader2 className="w-6 h-6 animate-spin" /> : (
                                                <><Zap className="w-6 h-6 mr-2 group-hover:scale-125 transition-transform" /> Deploy Rule</>
                                            )}
                                        </Button>
                                    </div>
                                </form>
                            </CardContent>
                        </Card>
                    )}

                    {rules.length === 0 ? (
                        <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-slate-100">
                            <AlertCircle className="w-16 h-16 text-slate-200 mx-auto mb-4" />
                            <p className="text-slate-800 font-black text-lg">No Active Monitoring</p>
                            <p className="text-sm text-slate-400 font-medium max-w-[280px] mx-auto">Create rules to observe query response patterns and detect bottlenecks</p>
                        </div>
                    ) : (
                        <div className="grid gap-6">
                            {rules.map((rule) => (
                                <Card key={rule.id} className={`group border-0 shadow-sm transition-all duration-300 rounded-2xl ${rule.is_active ? 'bg-white hover:shadow-xl hover:shadow-slate-200' : 'bg-slate-50/50 opacity-60 grayscale'}`}>
                                    <CardContent className="p-6">
                                        <div className="flex flex-col md:flex-row md:items-center gap-8">
                                            {/* Rule Header/Info */}
                                            <div className="flex-1">
                                                <div className="flex items-center gap-4 mb-4">
                                                    <div className={`p-3 rounded-xl ${rule.is_active ? 'bg-slate-900 text-white shadow-lg' : 'bg-slate-200 text-slate-400'}`}>
                                                        <Clock className="w-5 h-5" />
                                                    </div>
                                                    <div>
                                                        <Badge className={`${rule.is_active ? 'bg-slate-900 text-white border-transparent' : 'bg-slate-100 text-slate-400 border-slate-200'}`}>
                                                            {rule.status.replace(/_/g, ' ')} PHASE
                                                        </Badge>
                                                        <p className="text-sm font-black text-slate-800 mt-1">SLA: {rule.threshold_hours} Hour Threshold</p>
                                                    </div>
                                                </div>

                                                <div className="flex flex-wrap gap-3">
                                                    {rule.auto_priority_boost && (
                                                        <Badge variant="outline" className="text-[9px] font-black border-amber-200 text-amber-600 bg-amber-50">
                                                            <TrendingUp className="w-3 h-3 mr-1" />
                                                            AUTO-PRIORITY BOOST ENABLED
                                                        </Badge>
                                                    )}
                                                    <Badge variant="outline" className="text-[9px] font-black border-blue-200 text-blue-600 bg-blue-50">
                                                        ACTIVE MONITORING
                                                    </Badge>
                                                </div>
                                            </div>

                                            {/* Rule Controls */}
                                            <div className="flex items-center gap-6 bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                                                <div className="flex flex-col items-center gap-2">
                                                    <Label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Threshold</Label>
                                                    <div className="flex items-center gap-2">
                                                        <button
                                                            onClick={() => handleUpdateThreshold(rule, Math.max(1, (rule.threshold_hours || 0) - 1))}
                                                            className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center font-bold text-slate-600 hover:bg-slate-50"
                                                            disabled={!rule.is_active}
                                                        >-</button>
                                                        <span className="w-10 text-center font-black text-slate-800">{rule.threshold_hours}h</span>
                                                        <button
                                                            onClick={() => handleUpdateThreshold(rule, (rule.threshold_hours || 0) + 1)}
                                                            className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center font-bold text-slate-600 hover:bg-slate-50"
                                                            disabled={!rule.is_active}
                                                        >+</button>
                                                    </div>
                                                </div>

                                                <div className="w-[1px] h-10 bg-slate-200" />

                                                <div className="flex flex-col items-center gap-2">
                                                    <Label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Status</Label>
                                                    <Switch
                                                        checked={rule.is_active}
                                                        onCheckedChange={() => handleToggleActive(rule)}
                                                    />
                                                </div>

                                                <div className="w-[1px] h-10 bg-slate-200" />

                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="w-10 h-10 text-red-400 hover:text-red-700 hover:bg-red-50 rounded-xl"
                                                    onClick={() => {
                                                        if (window.confirm('Strike this rule from system configuration?')) {
                                                            deleteRuleMutation.mutate(rule.id);
                                                        }
                                                    }}
                                                >
                                                    <Trash2 className="w-5 h-5" />
                                                </Button>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}

                    <Alert className="bg-slate-900 border-0 rounded-2xl p-6 text-white shadow-xl shadow-slate-200 group overflow-hidden">
                        <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-white/5 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-1000" />
                        <AlertCircle className="h-6 w-6 text-blue-400" />
                        <AlertDescription className="text-slate-300 text-sm font-medium leading-relaxed pl-2 mt-1">
                            <strong className="text-white font-black block mb-1">Operational Protocol:</strong>
                            Monitored phases generate high-visibility alerts once the elapsed duration exceeds your specified threshold.
                            The <span className="font-black text-amber-400 uppercase">Auto-Boost</span> system uses neural-time mapping to dynamically elevate priority of mission-critical tasks without manual intervention.
                        </AlertDescription>
                    </Alert>
                </CardContent>
            </Card>
        </div>
    );
}
