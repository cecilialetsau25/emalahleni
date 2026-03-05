import React, { useState } from 'react';
import { db } from '../../firebase/config';
import { doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { Loader2, UserCheck, UserX, Wrench, Phone, Mail, Shield, Trash2, Zap, AlertCircle } from 'lucide-react';
import { Button, Card, CardContent, Badge, Tabs, TabsList, TabsTrigger, TabsContent, AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../ui-minimal';
import { motion, AnimatePresence } from 'framer-motion';

const specializationLabels = {
    electrical_faults: 'Electrical Faults',
    meter_issues: 'Meter Issues',
    new_connections: 'New Connections',
    maintenance: 'Maintenance',
    general: 'General',
};

const statusColors = {
    available: 'bg-green-100 text-green-700 border-green-200',
    busy: 'bg-amber-100 text-amber-700 border-amber-200',
    offline: 'bg-slate-100 text-slate-400 border-slate-200',
};

export default function ProviderManagement({ providers = [], isLoading, onRefresh }) {
    const [processing, setProcessing] = useState(null);
    const [deleteConfirm, setDeleteConfirm] = useState(null);

    const verifiedProviders = providers.filter(p => p.is_verified);
    const pendingProviders = providers.filter(p => !p.is_verified);

    const handleVerify = async (provider) => {
        setProcessing(provider.id);
        try {
            const providerRef = doc(db, 'users', provider.id);
            await updateDoc(providerRef, {
                is_verified: true,
                status: 'available',
                verifiedAt: new Date().toISOString()
            });
            if (onRefresh) onRefresh();
        } catch (err) {
            console.error('Verification failed:', err);
        } finally {
            setProcessing(null);
        }
    };

    const handleReject = async (provider) => {
        setProcessing(provider.id);
        try {
            // For security and cleanliness, we remove the unverified application
            await deleteDoc(doc(db, 'users', provider.id));
            if (onRefresh) onRefresh();
        } catch (err) {
            console.error('Rejection failed:', err);
        } finally {
            setProcessing(null);
            setDeleteConfirm(null);
        }
    };

    const ProviderCard = ({ provider, showActions = false }) => (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
        >
            <Card className="border-0 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden group">
                <div className={`h-1 w-full bg-gradient-to-r ${provider.is_verified ? 'from-green-500 to-green-600' : 'from-amber-400 to-amber-500'}`} />
                <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                        <div className="flex-1">
                            <div className="flex flex-wrap items-center gap-3 mb-4">
                                <h4 className="text-lg font-black text-slate-900 tracking-tight">{provider.name}</h4>
                                {provider.is_verified ? (
                                    <Badge className="bg-green-50 text-green-700 border-green-100">
                                        <Shield className="w-3 h-3 mr-1.5" />
                                        Official Personnel
                                    </Badge>
                                ) : (
                                    <Badge className="bg-amber-50 text-amber-700 border-amber-100">
                                        <AlertCircle className="w-3 h-3 mr-1.5" />
                                        Pending Verification
                                    </Badge>
                                )}
                                {provider.is_verified && (
                                    <Badge className={`${statusColors[provider.status || 'offline']} border-transparent`}>
                                        <div className={`w-1.5 h-1.5 rounded-full mr-1.5 ${provider.status === 'available' ? 'bg-green-500' : 'bg-amber-500'}`} />
                                        {provider.status || 'offline'}
                                    </Badge>
                                )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-3 gap-x-8 text-sm">
                                <div className="flex items-center gap-3 text-slate-600 font-medium">
                                    <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400">
                                        <Shield className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] uppercase font-black tracking-widest text-slate-400 leading-none mb-1">Employment ID</p>
                                        <span className="font-mono text-xs">{provider.salaryNumber || 'TEMP-AUTH'}</span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 text-slate-600 font-medium">
                                    <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400">
                                        <Wrench className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] uppercase font-black tracking-widest text-slate-400 leading-none mb-1">Specialization</p>
                                        <span className="font-bold">{specializationLabels[provider.specialization] || provider.specialization || 'General Technician'}</span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 text-slate-600 font-medium">
                                    <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400">
                                        <Phone className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] uppercase font-black tracking-widest text-slate-400 leading-none mb-1">Emergency Contact</p>
                                        <span className="font-bold">{provider.phone || 'N/A'}</span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 text-slate-600 font-medium">
                                    <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400">
                                        <Mail className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] uppercase font-black tracking-widest text-slate-400 leading-none mb-1">Municipal Email</p>
                                        <span className="font-bold truncate max-w-[150px]">{provider.email || 'N/A'}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {showActions && (
                            <div className="flex flex-row md:flex-col gap-2 pt-2 md:pt-0">
                                <Button
                                    onClick={() => handleVerify(provider)}
                                    disabled={processing === provider.id}
                                    className="bg-green-600 hover:bg-green-700 text-white font-black rounded-xl h-12 px-6 shadow-lg shadow-green-100"
                                >
                                    {processing === provider.id ? (
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                    ) : (
                                        <>
                                            <UserCheck className="w-5 h-5 mr-2" />
                                            Approve
                                        </>
                                    )}
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={() => setDeleteConfirm(provider)}
                                    disabled={processing === provider.id}
                                    className="rounded-xl h-12 px-4 border-red-100 text-red-500 hover:bg-red-50"
                                >
                                    <UserX className="w-5 h-5" />
                                </Button>
                            </div>
                        )}

                        {provider.is_verified && (
                            <div className="flex md:flex-col gap-2">
                                <Button variant="ghost" size="icon" className="h-10 w-10 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl" onClick={() => setDeleteConfirm(provider)}>
                                    <Trash2 className="w-4 h-4" />
                                </Button>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </motion.div>
    );

    if (isLoading) {
        return (
            <div className="space-y-6">
                {[1, 2, 3].map(i => (
                    <div key={i} className="h-32 bg-white rounded-3xl border border-slate-100 animate-pulse" />
                ))}
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto">
            <Tabs defaultValue="pending">
                <div className="flex items-center justify-between mb-8 overflow-x-auto pb-1">
                    <TabsList className="bg-white border border-slate-200 shadow-sm p-1.5 rounded-2xl h-14">
                        <TabsTrigger value="pending" className="px-6 rounded-xl">
                            Pending Validation
                            {pendingProviders.length > 0 && (
                                <Badge className="bg-amber-500 text-white ml-2 ring-2 ring-white">
                                    {pendingProviders.length}
                                </Badge>
                            )}
                        </TabsTrigger>
                        <TabsTrigger value="verified" className="px-6 rounded-xl">
                            Verified Roster
                            <Badge className="bg-slate-100 text-slate-500 border-slate-200 ml-2">
                                {verifiedProviders.length}
                            </Badge>
                        </TabsTrigger>
                    </TabsList>

                    <div className="hidden md:flex items-center gap-2 text-slate-400 px-4">
                        <Shield className="w-4 h-4" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Authorized Access Only</span>
                    </div>
                </div>

                <TabsContent value="pending" className="space-y-6">
                    <AnimatePresence mode="popLayout">
                        {pendingProviders.length === 0 ? (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="py-20 text-center bg-white rounded-3xl border-2 border-dashed border-slate-100 shadow-sm"
                            >
                                <div className="w-20 h-20 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-6">
                                    <UserCheck className="w-10 h-10 text-green-500" />
                                </div>
                                <h4 className="text-xl font-black text-slate-900 mb-2">Queue Cleared</h4>
                                <p className="text-slate-400 font-medium max-w-[280px] mx-auto text-sm">All technician applications have been meticulously reviewed and processed.</p>
                            </motion.div>
                        ) : (
                            pendingProviders.map(provider => (
                                <ProviderCard key={provider.id} provider={provider} showActions />
                            ))
                        )}
                    </AnimatePresence>
                </TabsContent>

                <TabsContent value="verified" className="space-y-6">
                    <AnimatePresence mode="popLayout">
                        {verifiedProviders.length === 0 ? (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="py-20 text-center bg-white rounded-3xl border-2 border-dashed border-slate-100 shadow-sm"
                            >
                                <div className="w-20 h-20 rounded-full bg-slate-50 flex items-center justify-center mx-auto mb-6">
                                    <Wrench className="w-10 h-10 text-slate-400" />
                                </div>
                                <h4 className="text-xl font-black text-slate-900 mb-2">No Verified Personnel</h4>
                                <p className="text-slate-400 font-medium max-w-[280px] mx-auto text-sm">Approve pending applications to build your municipal service roster.</p>
                            </motion.div>
                        ) : (
                            verifiedProviders.map(provider => (
                                <ProviderCard key={provider.id} provider={provider} />
                            ))
                        )}
                    </AnimatePresence>
                </TabsContent>
            </Tabs>

            <AlertDialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <div className="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center mb-4">
                            <AlertCircle className="w-8 h-8 text-red-600" />
                        </div>
                        <AlertDialogTitle>Revoke Personnel Authority?</AlertDialogTitle>
                        <AlertDialogDescription>
                            You are about to strike <span className="font-bold text-slate-900">{deleteConfirm?.name}</span> from the official roster. This will permanently remove their access to the Service Provider dashboard.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={() => setDeleteConfirm(null)}>Retain Access</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={() => handleReject(deleteConfirm)}
                            className="bg-red-600 hover:bg-red-700 shadow-lg shadow-red-100"
                        >
                            Confirm Revocation
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
