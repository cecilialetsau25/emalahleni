import React, { useState } from 'react';
import { db } from '../../firebase/config';
import { collection, addDoc, deleteDoc, doc } from 'firebase/firestore';
import { Loader2, User, MapPin, Phone, Mail, Plus, Trash2, Search, Zap } from 'lucide-react';
import { Button, Input, Label, Card, CardContent, Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, Badge } from '../ui-minimal';
import { motion, AnimatePresence } from 'framer-motion';

export default function ResidentManagement({ residents = [], isLoading, onRefresh }) {
    const [showAdd, setShowAdd] = useState(false);
    const [processing, setProcessing] = useState(false);
    const [deleteConfirm, setDeleteConfirm] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [formData, setFormData] = useState({
        meter_number: '',
        full_name: '',
        address: '',
        phone: '',
        email: '',
        suburb: '',
        password: '',
    });

    const handleAdd = async (e) => {
        e.preventDefault();
        setProcessing(true);
        try {
            await addDoc(collection(db, 'users'), {
                ...formData,
                role: 'Resident',
                createdAt: new Date().toISOString(),
                name: formData.full_name,
                password: formData.password || 'Emalahleni@2024' // Default if not provided
            });
            if (onRefresh) onRefresh();
            setFormData({ meter_number: '', full_name: '', address: '', phone: '', email: '', suburb: '' });
            setShowAdd(false);
        } catch (err) {
            console.error('Error adding resident:', err);
        } finally {
            setProcessing(false);
        }
    };

    const handleDelete = async (resident) => {
        setProcessing(true);
        try {
            await deleteDoc(doc(db, 'users', resident.id));
            if (onRefresh) onRefresh();
            setDeleteConfirm(null);
        } catch (err) {
            console.error('Error deleting resident:', err);
        } finally {
            setProcessing(false);
        }
    };

    const filteredResidents = residents.filter(r =>
        r.meter_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.address?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (isLoading) {
        return (
            <div className="space-y-6">
                {[1, 2, 3].map(i => (
                    <div key={i} className="h-24 bg-white rounded-3xl border border-slate-100 animate-pulse" />
                ))}
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto">
            <div className="flex flex-col md:flex-row items-center gap-4 mb-8">
                <div className="relative flex-1 group w-full">
                    <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                    <Input
                        placeholder="Search by meter, name, or street..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-12 h-14 bg-white border-slate-200 shadow-sm focus:shadow-md transition-all rounded-2xl font-medium"
                    />
                </div>
                <Button
                    onClick={() => setShowAdd(true)}
                    className="h-14 px-8 bg-slate-900 text-white rounded-2xl shadow-xl shadow-slate-200 font-black w-full md:w-auto"
                >
                    <Plus className="w-5 h-5 mr-2" />
                    Register Resident
                </Button>
            </div>

            <AnimatePresence mode="popLayout">
                {filteredResidents.length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="py-24 text-center bg-white rounded-[40px] border-2 border-dashed border-slate-100 shadow-sm"
                    >
                        <div className="w-20 h-20 rounded-full bg-slate-50 flex items-center justify-center mx-auto mb-6">
                            <User className="w-10 h-10 text-slate-300" />
                        </div>
                        <h4 className="text-xl font-black text-slate-900 mb-2">
                            {searchTerm ? 'Citizen Not Located' : 'Database Empty'}
                        </h4>
                        <p className="text-slate-400 font-medium max-w-[320px] mx-auto text-sm leading-relaxed">
                            {searchTerm ? `No records matching "${searchTerm}" found.` : 'Start populating the municipal directory by registering local residents.'}
                        </p>
                    </motion.div>
                ) : (
                    <div className="grid gap-4">
                        {filteredResidents.map(resident => (
                            <motion.div
                                key={resident.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                            >
                                <Card className="border-0 shadow-sm hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-300 rounded-3xl overflow-hidden group">
                                    <CardContent className="p-6">
                                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                            <div className="flex-1">
                                                <div className="flex flex-wrap items-center gap-3 mb-4">
                                                    <Badge className="bg-blue-50 text-blue-700 border-blue-100 font-mono text-[11px] px-3">
                                                        {resident.meter_number || 'NO-METER'}
                                                    </Badge>
                                                    <h4 className="text-lg font-black text-slate-900 tracking-tight">
                                                        {resident.name || resident.full_name || 'Unnamed Resident'}
                                                    </h4>
                                                </div>

                                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-3 gap-x-6 text-sm">
                                                    <div className="flex items-center gap-2.5 text-slate-500 font-medium overflow-hidden">
                                                        <MapPin className="w-4 h-4 text-blue-400 shrink-0" />
                                                        <span className="truncate">{resident.address || 'Address unlisted'}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2.5 text-slate-500 font-medium">
                                                        <Phone className="w-4 h-4 text-green-400 shrink-0" />
                                                        <span>{resident.phone || 'No phone'}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2.5 text-slate-500 font-medium overflow-hidden">
                                                        <Mail className="w-4 h-4 text-slate-300 shrink-0" />
                                                        <span className="truncate">{resident.email || 'No email'}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <div className="h-8 w-[1px] bg-slate-100 mx-2 hidden md:block" />
                                                <Button
                                                    size="icon"
                                                    variant="ghost"
                                                    className="text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl h-12 w-12"
                                                    onClick={() => setDeleteConfirm(resident)}
                                                >
                                                    <Trash2 className="w-5 h-5" />
                                                </Button>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        ))}
                    </div>
                )}
            </AnimatePresence>

            {/* Add Resident Dialog */}
            <Dialog open={showAdd} onOpenChange={setShowAdd}>
                <DialogContent className="sm:max-w-2xl bg-white rounded-3xl overflow-hidden p-0 border-0 shadow-2xl">
                    <div className="bg-slate-900 p-8 text-white relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-10">
                            <User className="w-32 h-32 -mr-8 -mt-8" />
                        </div>
                        <DialogTitle className="text-3xl font-black tracking-tight text-white mb-2">Citizen Registration</DialogTitle>
                        <DialogDescription className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Municipal Resident Enrollment</DialogDescription>
                    </div>

                    <form onSubmit={handleAdd} className="p-8 space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label className="uppercase text-[10px] font-black text-slate-400 tracking-widest ml-1">Meter Serial Number *</Label>
                                <Input
                                    value={formData.meter_number}
                                    onChange={(e) => setFormData({ ...formData, meter_number: e.target.value })}
                                    placeholder="e.g. EM-990-22"
                                    className="rounded-xl h-12 border-slate-100 focus:ring-blue-500"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="uppercase text-[10px] font-black text-slate-400 tracking-widest ml-1">Legal Full Name *</Label>
                                <Input
                                    value={formData.full_name}
                                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                                    placeholder="Johnathan Doe"
                                    className="rounded-xl h-12 border-slate-100 focus:ring-blue-500"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label className="uppercase text-[10px] font-black text-slate-400 tracking-widest ml-1">Physical Residence</Label>
                            <div className="relative">
                                <Input
                                    value={formData.address}
                                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                    placeholder="123 Mandela Street, eMalahleni"
                                    className="rounded-xl h-12 border-slate-100 pl-12 focus:ring-blue-500"
                                />
                                <MapPin className="absolute left-4 top-3.5 w-5 h-5 text-slate-300" />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label className="uppercase text-[10px] font-black text-slate-400 tracking-widest ml-1">Contact Phone</Label>
                                <Input
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    placeholder="+27 12 345 6789"
                                    className="rounded-xl h-12 border-slate-100 focus:ring-blue-500"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="uppercase text-[10px] font-black text-slate-400 tracking-widest ml-1">Residential Suburb</Label>
                                <Input
                                    value={formData.suburb}
                                    onChange={(e) => setFormData({ ...formData, suburb: e.target.value })}
                                    placeholder="e.g. Highveld"
                                    className="rounded-xl h-12 border-slate-100 focus:ring-blue-500"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label className="uppercase text-[10px] font-black text-slate-400 tracking-widest ml-1">Secure Email Address</Label>
                                <div className="relative">
                                    <Input
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        placeholder="resident@connect.za"
                                        className="rounded-xl h-12 border-slate-100 pl-12 focus:ring-blue-500"
                                    />
                                    <Mail className="absolute left-4 top-3.5 w-5 h-5 text-slate-300" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label className="uppercase text-[10px] font-black text-slate-400 tracking-widest ml-1">Initial Account Password *</Label>
                                <Input
                                    type="text"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    placeholder="Set temporary password"
                                    className="rounded-xl h-12 border-slate-100 focus:ring-blue-500"
                                    required
                                />
                            </div>
                        </div>

                        <div className="flex gap-4 pt-6 mt-4 border-t border-slate-50">
                            <Button type="button" variant="outline" onClick={() => setShowAdd(false)} className="flex-1 h-14 rounded-2xl font-bold border-slate-200">
                                Cancel
                            </Button>
                            <Button type="submit" className="flex-1 h-14 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black shadow-xl shadow-blue-100 transition-all text-lg" disabled={processing}>
                                {processing ? <Loader2 className="w-6 h-6 animate-spin" /> : (
                                    <><Zap className="w-5 h-5 mr-2" /> Authorize & Register</>
                                )}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation */}
            <AlertDialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
                <AlertDialogContent className="rounded-[40px] p-10">
                    <AlertDialogHeader>
                        <div className="w-20 h-20 rounded-[30px] bg-red-50 flex items-center justify-center mb-8">
                            <Trash2 className="w-10 h-10 text-red-500" />
                        </div>
                        <AlertDialogTitle className="text-3xl font-black tracking-tight text-slate-900 mb-4">Evict from Database?</AlertDialogTitle>
                        <AlertDialogDescription className="text-slate-500 font-medium text-base leading-relaxed">
                            You are about to remove <span className="font-black text-slate-900 underline decoration-red-200">{deleteConfirm?.name || deleteConfirm?.full_name}</span> from the official registry. This action is irreversible.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="mt-10">
                        <AlertDialogCancel onClick={() => setDeleteConfirm(null)} className="h-14 px-8 rounded-2xl border-slate-200 font-bold">Retain Record</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={() => handleDelete(deleteConfirm)}
                            className="h-14 px-10 bg-red-600 hover:bg-red-700 text-white rounded-2xl font-black shadow-xl shadow-red-100"
                        >
                            {processing ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Confirm Eviction'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
