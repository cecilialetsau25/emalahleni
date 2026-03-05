import React, { useState } from 'react';
import { db } from '../../firebase/config';
import { collection, addDoc } from 'firebase/firestore';
import { Zap, Loader2, X, MapPin, FileText, Info, ChevronRight, ArrowLeft, Target } from 'lucide-react';
import { Modal, Button, Input, Label, Select, SelectItem, Badge } from '../ui-minimal';
import { DEPARTMENTS } from '../../constants/departments';
import { motion, AnimatePresence } from 'framer-motion';

export default function LogQueryModal({ open, onClose, session, onSuccess }) {
    const [step, setStep] = useState(1);
    const [selectedDept, setSelectedDept] = useState(null);
    const [loading, setLoading] = useState(false);
    const [locating, setLocating] = useState(false);
    const [formData, setFormData] = useState({
        issueType: '',
        address: session?.address || '',
        description: '',
    });

    const handleGetLocation = () => {
        if (!navigator.geolocation) {
            alert('Geolocation is not supported by your browser');
            return;
        }

        setLocating(true);
        navigator.geolocation.getCurrentPosition(async (position) => {
            const { latitude, longitude } = position.coords;
            try {
                // Using Nominatim (OpenStreetMap) for free reverse geocoding
                const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
                const data = await res.json();
                if (data.display_name) {
                    setFormData(prev => ({ ...prev, address: data.display_name }));
                } else {
                    setFormData(prev => ({ ...prev, address: `${latitude.toFixed(6)}, ${longitude.toFixed(6)}` }));
                }
            } catch (err) {
                console.error('Geocoding error:', err);
                setFormData(prev => ({ ...prev, address: `${latitude.toFixed(6)}, ${longitude.toFixed(6)}` }));
            } finally {
                setLocating(false);
            }
        }, (err) => {
            console.error('Geolocation error:', err);
            alert(`Location access denied or failed: ${err.message}`);
            setLocating(false);
        }, { enableHighAccuracy: true });
    };

    const handleDeptSelect = (dept) => {
        setSelectedDept(dept);
        setStep(2);
    };

    const handleBack = () => {
        setStep(1);
        setSelectedDept(null);
        setLocating(false);
        setFormData(prev => ({ ...prev, issueType: '' }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.issueType || !formData.address || !formData.description) return;

        if (!session?.uid) {
            alert('Security Error: Resident identity session not found. Please log in again.');
            return;
        }

        setLoading(true);
        try {
            await addDoc(collection(db, 'queries'), {
                ...formData,
                departmentId: selectedDept.id,
                departmentLabel: selectedDept.label,
                residentId: session.uid,
                residentName: session.name || 'Anonymous Resident',
                meterNumber: session.meterNumber || 'NOTSET',
                status: 'pending',
                createdAt: new Date().toISOString(),
                reference_number: `REF-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
                updatedAt: new Date().toISOString()
            });
            if (onSuccess) onSuccess();
            onClose();
        } catch (err) {
            console.error('Submission failure:', err);
            const errorMessage = err.code === 'permission-denied'
                ? 'Mission Abort: Municipal server denied access. Please verify account permissions.'
                : `Mission Abort: ${err.message || 'Connectivity failure.'}`;
            alert(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal isOpen={open} onClose={onClose} className="max-w-2xl p-0 overflow-hidden rounded-[3rem] border-0 shadow-2xl">
            {/* Header */}
            <div className="bg-white border-b border-slate-100 p-8 flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Log a New Complaint</h2>
                    <p className="text-slate-400 font-medium">
                        {step === 1 ? 'Step 1: Select the department' : `Step 2: Details for ${selectedDept?.label}`}
                    </p>
                </div>
                <button onClick={onClose} className="p-2 hover:bg-slate-50 rounded-full transition-colors">
                    <X className="w-6 h-6 text-slate-400" />
                </button>
            </div>

            <div className="p-8 bg-white min-h-[400px]">
                <AnimatePresence mode="wait">
                    {step === 1 ? (
                        <motion.div
                            key="step1"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            className="grid grid-cols-2 gap-4"
                        >
                            {DEPARTMENTS.map((dept) => (
                                <button
                                    key={dept.id}
                                    onClick={() => handleDeptSelect(dept)}
                                    className={`flex items-center justify-between p-4 rounded-2xl border ${dept.bg} ${dept.borderColor} hover:shadow-md transition-all group text-left`}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="text-3xl grayscale group-hover:grayscale-0 transition-all duration-300">
                                            {dept.icon}
                                        </div>
                                        <span className={`font-bold ${dept.textColor}`}>{dept.label}</span>
                                    </div>
                                    <ChevronRight className={`w-5 h-5 ${dept.textColor} opacity-40 group-hover:opacity-100 transition-opacity`} />
                                </button>
                            ))}
                        </motion.div>
                    ) : (
                        <motion.div
                            key="step2"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                        >
                            <form onSubmit={handleSubmit} className="space-y-6">
                                {/* Back Button */}
                                <button
                                    type="button"
                                    onClick={handleBack}
                                    className="flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-blue-600 transition-colors mb-4"
                                >
                                    <ArrowLeft className="w-4 h-4" />
                                    Change Department
                                </button>

                                {/* Issue Type */}
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nature of Fault</Label>
                                    <Select
                                        value={formData.issueType}
                                        onValueChange={(val) => setFormData({ ...formData, issueType: val })}
                                        placeholder="Select fault type"
                                        className="h-14 rounded-2xl border-2 border-slate-50 font-bold text-slate-700"
                                    >
                                        {selectedDept.categories.map((cat, idx) => (
                                            <SelectItem
                                                key={`${selectedDept.id}-${cat.value}-${idx}`}
                                                value={cat.value}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <span className="text-xl">{cat.icon}</span>
                                                    <span className="font-bold">{cat.label}</span>
                                                </div>
                                            </SelectItem>
                                        ))}
                                    </Select>
                                </div>

                                {/* Address */}
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Operational Address</Label>
                                    <div className="relative group/address">
                                        <Input
                                            placeholder="e.g. 123 Mandel Street"
                                            value={formData.address}
                                            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                            required
                                            className="h-14 pl-12 pr-14 rounded-2xl border-2 border-slate-50 font-bold"
                                        />
                                        <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                                        <button
                                            type="button"
                                            onClick={handleGetLocation}
                                            disabled={locating}
                                            className="absolute right-2 top-1/2 -translate-y-1/2 p-2.5 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors disabled:opacity-50"
                                            title="Use my current location"
                                        >
                                            {locating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Target className="w-4 h-4" />}
                                        </button>
                                    </div>
                                </div>

                                {/* Description */}
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Incident Narrative</Label>
                                    <textarea
                                        className="w-full h-32 p-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:ring-2 focus:ring-blue-100 outline-none transition-all placeholder:text-slate-300 font-bold text-slate-700 text-sm"
                                        placeholder="Describe the issue..."
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        required
                                    />
                                </div>

                                <Button
                                    type="submit"
                                    className="w-full h-14 bg-blue-600 text-white rounded-2xl font-black shadow-xl shadow-blue-100 text-lg"
                                    disabled={loading || !formData.issueType || !formData.description}
                                >
                                    {loading ? <Loader2 className="w-6 h-6 animate-spin mx-auto" /> : 'Log Complaint'}
                                </Button>
                            </form>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </Modal>
    );
}
