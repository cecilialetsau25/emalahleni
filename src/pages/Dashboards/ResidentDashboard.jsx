import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../firebase/config';
import {
    Zap, LogOut, Plus, Clock, CheckCircle2,
    Wrench, RefreshCw, FileText, User, Search, Bell, MapPin, Hash, ChevronRight
} from 'lucide-react';
import { Button, Card, CardContent, Badge } from '../../components/ui-minimal';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { collection, query as firestoreQuery, where, getDocs, orderBy, doc, getDoc } from 'firebase/firestore';
import LogQueryModal from '../../components/resident/LogQueryModal';
import QueryCard from '../../components/resident/QueryCard';
import ChatDrawer from '../../components/chat/ChatDrawer';

export default function ResidentDashboard() {
    const { currentUser, logout } = useAuth();
    const navigate = useNavigate();
    const [session, setSession] = useState(null);
    const [showLogModal, setShowLogModal] = useState(false);
    const [chatConfig, setChatConfig] = useState({ isOpen: false, queryId: null, otherPartyName: '' });

    // Load resident session after login
    useEffect(() => {
        const fetchResidentProfile = async () => {
            if (!currentUser) {
                navigate('/resident-login', { replace: true });
                return;
            }
            const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
            if (!userDoc.exists()) {
                navigate('/resident-login', { replace: true });
                return;
            }
            setSession({ uid: currentUser.uid, ...userDoc.data() });
        };
        fetchResidentProfile();
    }, [currentUser, navigate]);

    // Fetch queries for this resident
    const { data: queries = [], isLoading, refetch } = useQuery({
        queryKey: ['residentQueries', session?.uid],
        queryFn: async () => {
            if (!session?.uid) return [];
            try {
                const q = firestoreQuery(
                    collection(db, 'queries'),
                    where('residentId', '==', session.uid)
                );
                const snapshot = await getDocs(q);
                const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                return data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            } catch (err) {
                console.error('Firestore query error:', err);
                return [];
            }
        },
        enabled: !!session?.uid,
    });

    const handleLogout = async () => {
        await logout();
        navigate('/', { replace: true });
    };

    const getCounts = () => ({
        pending: queries.filter(q => q.status === 'pending').length,
        inProgress: queries.filter(q => ['assigned', 'in_progress'].includes(q.status)).length,
        resolved: queries.filter(q => ['resolved', 'closed'].includes(q.status)).length,
    });

    if (!session) return null;

    const counts = getCounts();
    const initials = session.name ? session.name.split(' ').map(n => n[0]).join('').toUpperCase() : '??';

    return (
        <div className="min-h-screen bg-[#06080F] text-slate-300 selection:bg-blue-500/30">
            {/* Header */}
            <header className="border-b border-white/5 bg-[#0A0C14]/80 backdrop-blur-xl sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                            <Zap className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h1 className="font-bold text-lg text-white leading-none">eMalahleni Municipality</h1>
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Resident Portal</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="hidden md:flex items-center gap-4 border-r border-white/5 pr-6">
                            <button className="p-2 hover:bg-white/5 rounded-full transition-colors text-slate-400">
                                <Search className="w-5 h-5" />
                            </button>
                            <button className="p-2 hover:bg-white/5 rounded-full transition-colors text-slate-400 relative">
                                <Bell className="w-5 h-5" />
                                <span className="absolute top-2 right-2 w-2 h-2 bg-purple-500 rounded-full border-2 border-[#0A0C14]" />
                            </button>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="text-right hidden sm:block">
                                <p className="text-sm font-bold text-white leading-none">{session.name?.toLowerCase()}</p>
                                <p className="text-[10px] text-slate-500 font-bold mt-1">Meter: {session.meterNumber}</p>
                            </div>
                            <button onClick={handleLogout} className="w-10 h-10 rounded-xl bg-indigo-500 flex items-center justify-center text-white font-black text-sm shadow-lg shadow-indigo-500/20 hover:scale-105 transition-transform active:scale-95">
                                {initials}
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-6 py-8">
                {/* Hero Banner */}
                <section className="mb-10">
                    <div className="relative rounded-[2.5rem] overflow-hidden bg-gradient-to-r from-[#4A6CF7] via-[#3B59E9] to-[#1E3BB3] p-10 md:p-12 shadow-2xl shadow-blue-500/10">
                        {/* Decorative background circle */}
                        <div className="absolute top-[-20%] right-[-10%] w-96 h-96 bg-white/10 rounded-full blur-3xl" />

                        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
                            <div className="space-y-6">
                                <Badge className="bg-white/10 text-white border-white/20 px-4 py-2 rounded-xl backdrop-blur-md flex items-center gap-2 w-fit">
                                    <div className="w-1.5 h-1.5 rounded-full bg-blue-300 animate-pulse" />
                                    <span className="text-[10px] font-black tracking-[0.15em]">Active Status</span>
                                </Badge>

                                <div>
                                    <h2 className="text-4xl md:text-5xl font-black text-white tracking-tight mb-3">
                                        Welcome back, {session.name?.split(' ')[0]} 👋
                                    </h2>
                                    <p className="text-blue-100/80 font-medium text-lg max-w-xl leading-relaxed">
                                        Manage your service requests and track complaint progress all in one place
                                    </p>
                                </div>

                                <div className="flex flex-wrap gap-3">
                                    <div className="flex items-center gap-2 bg-black/20 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/10 text-white">
                                        <Hash className="w-4 h-4 text-blue-300" />
                                        <span className="text-sm font-black">{session.meterNumber}</span>
                                    </div>
                                    <div className="flex items-center gap-2 bg-black/20 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/10 text-white">
                                        <MapPin className="w-4 h-4 text-blue-300" />
                                        <span className="text-sm font-black">{session.address?.split(',')[0]} Street</span>
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={() => setShowLogModal(true)}
                                className="h-16 px-10 rounded-2xl bg-white text-blue-700 font-black text-lg shadow-xl hover:scale-105 transition-all active:scale-95 flex items-center gap-3 shrink-0"
                            >
                                <Plus className="w-6 h-6" />
                                New Complaint
                            </button>
                        </div>
                    </div>
                </section>

                {/* Stats Grid */}
                <section className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
                    {/* Waiting Card */}
                    <Card className="bg-[#0D111C] border-[#1A1F2E] rounded-[2rem] p-6 group hover:border-amber-500/30 transition-all cursor-default">
                        <div className="flex items-start justify-between mb-8">
                            <div className="w-14 h-14 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500 shadow-inner">
                                <Clock className="w-7 h-7" />
                            </div>
                            <div className="flex items-center gap-1.5 text-amber-500/60 font-bold text-[10px] uppercase tracking-widest">
                                <div className="w-3 h-0.5 bg-amber-500" />
                                Waiting
                            </div>
                        </div>
                        <h3 className="text-5xl font-black text-white mb-2">{counts.pending}</h3>
                        <p className="text-sm text-slate-500 font-bold">Pending Complaints</p>
                    </Card>

                    {/* In Progress Card */}
                    <Card className="bg-gradient-to-br from-[#2055FD] to-[#15349B] border-transparent rounded-[2.5rem] p-8 relative overflow-hidden group transition-all">
                        {/* Overlay pattern or glow */}
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl -mr-16 -mt-16" />

                        <div className="flex items-start justify-between mb-6 relative z-10">
                            <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center text-white border border-white/10 group-hover:scale-110 transition-transform">
                                <Wrench className="w-7 h-7" />
                            </div>
                            <Badge className="bg-white/10 text-white border-white/20 tracking-widest px-4 py-1.5">
                                Active
                            </Badge>
                        </div>

                        <h3 className="text-6xl font-black text-white mb-1 relative z-10">{counts.inProgress}</h3>
                        <p className="text-blue-100 font-bold mb-6 relative z-10 text-sm italic">In Progress</p>

                        <div className="space-y-2 relative z-10">
                            <div className="flex justify-between items-end">
                                <span className="text-[10px] text-white/60 font-black uppercase tracking-widest">Progress</span>
                                <span className="text-xs text-white font-black tracking-tight">40%</span>
                            </div>
                            <div className="h-2.5 w-full bg-black/20 rounded-full p-0.5">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: '40%' }}
                                    className="h-full bg-white rounded-full"
                                />
                            </div>
                        </div>
                    </Card>

                    {/* Resolved Card */}
                    <Card className="bg-[#0D111C] border-[#1A1F2E] rounded-[2rem] p-6 group hover:border-green-500/30 transition-all cursor-default">
                        <div className="flex items-start justify-between mb-8">
                            <div className="w-14 h-14 rounded-2xl bg-green-500/10 flex items-center justify-center text-green-500">
                                <CheckCircle2 className="w-7 h-7" />
                            </div>
                            <div className="flex items-center gap-1.5 text-green-400 font-bold text-[10px] uppercase tracking-widest">
                                <ChevronRight className="w-4 h-4 rotate-[-45deg]" />
                                Done
                            </div>
                        </div>
                        <h3 className="text-5xl font-black text-white mb-2">{counts.resolved}</h3>
                        <p className="text-sm text-slate-500 font-bold">Resolved Issues</p>
                    </Card>
                </section>

                {/* Complaints Section */}
                <section className="bg-[#0D111C]/50 border border-white/5 rounded-[3rem] p-8">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h3 className="text-2xl font-black text-white">Your Complaints</h3>
                            <p className="text-slate-500 text-sm font-bold mt-1">Track and manage all service requests</p>
                        </div>
                        <button
                            onClick={() => refetch()}
                            className="flex items-center gap-2 px-6 py-3 rounded-2xl border border-white/5 hover:bg-white/5 text-slate-400 font-bold text-sm transition-all active:scale-95"
                        >
                            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                            Refresh
                        </button>
                    </div>

                    <div className="space-y-4">
                        {isLoading ? (
                            <div className="py-24 text-center">
                                <RefreshCw className="w-10 h-10 text-blue-500/20 animate-spin mx-auto mb-4" />
                                <p className="text-slate-600 font-bold uppercase tracking-[0.2em] text-[10px]">Accessing Secure Records...</p>
                            </div>
                        ) : queries.length === 0 ? (
                            <div className="py-24 text-center bg-[#06080F]/50 rounded-[2rem] border border-dashed border-white/5">
                                <FileText className="w-12 h-12 text-slate-700 mx-auto mb-4" />
                                <h4 className="font-black text-slate-400 mb-2">No complaints found</h4>
                                <p className="text-slate-600 text-sm mb-6">Everything seems to be in order.</p>
                                <Button onClick={() => setShowLogModal(true)} className="bg-blue-600 text-white rounded-xl">
                                    Log First Complaint
                                </Button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-6">
                                <AnimatePresence>
                                    {queries.map((query, i) => (
                                        <motion.div key={query.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}>
                                            <QueryCard
                                                key={query.id}
                                                query={query}
                                                session={{ name: currentUser?.displayName || 'Citizen' }}
                                                onOpenChat={(queryId, providerName) => setChatConfig({
                                                    isOpen: true,
                                                    queryId,
                                                    otherPartyName: providerName
                                                })}
                                            />
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                            </div>
                        )}

                        {/* Empty state footer as seen in screenshot */}
                        {!isLoading && queries.length > 0 && (
                            <div className="pt-10 pb-6 text-center">
                                <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4 text-slate-600">
                                    <CheckCircle2 className="w-6 h-6" />
                                </div>
                                <p className="text-slate-600 font-bold text-xs">All caught up! No more complaints to display.</p>
                            </div>
                        )}
                    </div>
                </section>
            </main>

            {/* Log Query Modal */}
            <AnimatePresence>
                {session && showLogModal && (
                    <LogQueryModal
                        isOpen={showLogModal}
                        onClose={() => setShowLogModal(false)}
                        session={session}
                        onSuccess={() => {
                            refetch();
                            setShowLogModal(false);
                        }}
                    />
                )}
            </AnimatePresence>

            {/* Global Styles for the dark theme scrollbar */}
            <style jsx global>{`
                ::-webkit-scrollbar {
                    width: 8px;
                }
                ::-webkit-scrollbar-track {
                    background: #06080F;
                }
                ::-webkit-scrollbar-thumb {
                    background: #1A1F2E;
                    border-radius: 10px;
                }
                ::-webkit-scrollbar-thumb:hover {
                    background: #252D40;
                }
            `}</style>
        </div>
    );
}
