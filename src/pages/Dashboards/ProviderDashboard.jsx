import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../firebase/config';
import {
    Zap, LogOut, Clock, CheckCircle2, Wrench, RefreshCw,
    FileText, User, MapPin, Phone, PlayCircle, MessageSquare, Power, Search, Bell, ChevronRight, Activity, ShieldCheck
} from 'lucide-react';
import { Button, Card, CardContent, CardHeader, CardTitle, Badge, Tabs, TabsList, TabsTrigger, TabsContent, DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '../../components/ui-minimal';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { collection, getDocs, orderBy, query as firestoreQuery, where, doc, updateDoc, getDoc } from 'firebase/firestore';

import ProviderQueryCard from '../../components/provider/ProviderQueryCard';
import UpdateQueryModal from '../../components/provider/UpdateQueryModal';
import ChatDrawer from '../../components/chat/ChatDrawer';

export default function ProviderDashboard() {
    const { currentUser, userRole, logout } = useAuth();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [selectedQuery, setSelectedQuery] = useState(null);
    const [showUpdateModal, setShowUpdateModal] = useState(false);
    const [chatConfig, setChatConfig] = useState({ isOpen: false, queryId: null, otherPartyName: '' });
    const [activeTab, setActiveTab] = useState('assigned');
    const [providerStatus, setProviderStatus] = useState('available');

    // Verify Provider Access
    useEffect(() => {
        if (userRole && userRole !== 'Service Provider' && userRole !== 'Admin' && userRole !== 'Super Admin') {
            navigate('/');
        }
    }, [userRole, navigate]);

    // Data Fetching
    const { data: queries = [], isLoading, refetch } = useQuery({
        queryKey: ['providerQueries', currentUser?.uid],
        queryFn: async () => {
            if (!currentUser?.uid) return [];
            const q = firestoreQuery(
                collection(db, 'queries'),
                where('providerId', '==', currentUser.uid),
                orderBy('createdAt', 'desc')
            );
            const snapshot = await getDocs(q);
            return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        },
        enabled: !!currentUser?.uid,
    });

    // Fetch current provider status
    useEffect(() => {
        const fetchStatus = async () => {
            if (currentUser?.uid) {
                const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
                if (userDoc.exists() && userDoc.data().status) {
                    setProviderStatus(userDoc.data().status);
                }
            }
        };
        fetchStatus();
    }, [currentUser]);

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    const handleUpdateStatus = () => {
        refetch();
        setSelectedQuery(null);
        setShowUpdateModal(false); // Close modal after update
    };

    const handleStatusChange = async (newStatus) => {
        setProviderStatus(newStatus);
        try {
            await updateDoc(doc(db, 'users', currentUser.uid), { status: newStatus });
        } catch (err) {
            console.error('Field sync failed:', err);
        }
    };

    const activeQueries = queries.filter(q => ['assigned', 'in_progress'].includes(q.status));
    const completedQueries = queries.filter(q => ['resolved', 'closed'].includes(q.status));

    const statusConfig = {
        available: { label: 'Active & Available', color: 'bg-green-500', bg: 'bg-green-50', text: 'text-green-600', border: 'border-green-100' },
        busy: { label: 'On Assignment', color: 'bg-orange-500', bg: 'bg-orange-50', text: 'text-orange-600', border: 'border-orange-100' },
        offline: { label: 'Off Duty', color: 'bg-slate-400', bg: 'bg-slate-50', text: 'text-slate-500', border: 'border-slate-100' }
    };

    return (
        <div className="min-h-screen bg-[#F9F9F7] text-slate-800 font-sans selection:bg-orange-100 selection:text-orange-900">
            {/* Redesigned Light Header */}
            <header className="bg-white border-b border-gray-100 sticky top-0 z-50 shadow-sm px-6 py-4">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link to="/" className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center shadow-md">
                            <Zap className="w-5 h-5 text-white" />
                        </Link>
                        <div>
                            <h1 className="font-bold text-lg text-slate-800 leading-none tracking-tight">eMalahleni Electrical</h1>
                            <div className="flex items-center gap-2 mt-1">
                                <Badge className="bg-orange-50 text-orange-600 border-orange-100 text-[9px] font-bold px-2 py-0">SERVICE PORTAL</Badge>
                                <span className="text-[10px] text-slate-400 font-medium uppercase tracking-widest">Technician Dashboard</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="hidden lg:flex items-center gap-3">
                            <DropdownMenu>
                                <DropdownMenuTrigger>
                                    <div className={`flex items-center gap-3 px-4 h-11 rounded-xl border ${statusConfig[providerStatus]?.border} ${statusConfig[providerStatus]?.bg} transition-all cursor-pointer hover:shadow-sm`}>
                                        <div className="relative">
                                            <div className={`w-2.5 h-2.5 rounded-full ${statusConfig[providerStatus]?.color}`} />
                                            {providerStatus === 'available' && <div className={`absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full ${statusConfig[providerStatus]?.color} animate-ping opacity-20`} />}
                                        </div>
                                        <span className={`text-[11px] font-bold uppercase tracking-wider ${statusConfig[providerStatus]?.text}`}>
                                            {statusConfig[providerStatus]?.label}
                                        </span>
                                    </div>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="right" className="w-56 p-2 rounded-xl bg-white border-gray-100 shadow-xl">
                                    {Object.entries(statusConfig).map(([key, cfg]) => (
                                        <DropdownMenuItem key={key} onClick={() => handleStatusChange(key)} className="rounded-lg mb-1 p-3 hover:bg-orange-50 transition-colors cursor-pointer group">
                                            <div className={`w-3 h-3 rounded-full ${cfg.color} mr-3 group-hover:scale-110 transition-transform`} />
                                            <span className="font-bold text-slate-600 text-xs">{cfg.label}</span>
                                        </DropdownMenuItem>
                                    ))}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>

                        <div className="flex items-center gap-4 pl-6 border-l border-gray-100">
                            <div className="text-right hidden sm:block">
                                <p className="text-sm font-bold text-slate-800 leading-none">{currentUser?.displayName || 'Service Tech'}</p>
                                <p className="text-[10px] text-slate-400 font-bold mt-1 uppercase tracking-tight">Verified Personnel</p>
                            </div>
                            <Button variant="ghost" size="icon" onClick={handleLogout} className="w-10 h-10 rounded-xl text-slate-400 hover:text-orange-600 hover:bg-orange-50 transition-all">
                                <LogOut className="w-5 h-5" />
                            </Button>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-6 py-10">
                {/* Dashboard Summary Section */}
                <section className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-12">
                    <div className="lg:col-span-3 relative rounded-3xl overflow-hidden bg-white border border-gray-100 p-8 shadow-sm">
                        <div className="h-[6px] w-full bg-[#F59E0B] absolute top-0 left-0" />

                        <div className="relative z-10">
                            <div className="flex items-center gap-3 mb-6">
                                <Badge className="bg-orange-50 text-orange-600 border-orange-100 px-3 py-1 rounded-lg flex items-center gap-2">
                                    <Activity className="w-3.5 h-3.5" />
                                    <span className="text-[10px] font-bold uppercase tracking-widest">Live Activity</span>
                                </Badge>
                                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Station: eMalahleni Central</span>
                            </div>

                            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                                <div>
                                    <h2 className="text-4xl font-bold text-slate-800 tracking-tight mb-2">Technical Overview</h2>
                                    <p className="text-slate-500 font-medium max-w-lg leading-relaxed">
                                        Welcome back, <span className="text-orange-600 font-bold">{currentUser?.displayName?.split(' ')[0]}</span>. Your current deployment status and active assignments are listed below.
                                    </p>
                                </div>

                                <div className="flex items-center gap-12 bg-slate-50 p-6 rounded-2xl border border-gray-100">
                                    <div>
                                        <p className="text-4xl font-bold text-slate-800 mb-1">{activeQueries.length}</p>
                                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Active Jobs</p>
                                    </div>
                                    <div className="w-[1px] h-10 bg-gray-200" />
                                    <div>
                                        <p className="text-4xl font-bold text-green-600 mb-1">{completedQueries.length}</p>
                                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Resolved</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <Card className="bg-white border border-gray-100 rounded-3xl p-8 shadow-sm flex flex-col justify-between overflow-hidden relative group">
                        <div className="h-[6px] w-full bg-[#F59E0B] absolute top-0 left-0" />
                        <div className="relative z-10">
                            <div className="w-12 h-12 rounded-2xl bg-orange-50 flex items-center justify-center text-orange-600 mb-6">
                                <RefreshCw className={`w-6 h-6 ${isLoading ? 'animate-spin' : ''}`} />
                            </div>
                            <h3 className="text-xl font-bold text-slate-800 mb-2">Sync Status</h3>
                            <p className="text-sm text-slate-500 leading-relaxed font-medium">
                                Last synced with central dispatch: Just now
                            </p>
                        </div>
                        <Button
                            variant="outline"
                            onClick={() => refetch()}
                            className="w-full h-12 rounded-xl border-orange-100 bg-orange-50 text-orange-600 font-bold text-xs hover:bg-orange-100 hover:text-orange-700 transition-all mt-6"
                        >
                            Deep Sync
                        </Button>
                    </Card>
                </section>

                {/* Mission Control Tabs */}
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                    <div className="mb-8 overflow-x-auto pb-1 scrollbar-none">
                        <TabsList className="bg-[#F1F5F9] p-1.5 rounded-2xl h-16 shadow-none border border-gray-100">
                            <TabsTrigger value="assigned" className="px-10 rounded-xl font-bold text-sm data-[state=active]:bg-white data-[state=active]:text-slate-800 data-[state=active]:shadow-sm transition-all h-full text-slate-500">
                                <div className="flex items-center gap-3">
                                    Active Assignments
                                    {activeQueries.length > 0 &&
                                        <span className="w-6 h-6 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center text-[11px] font-bold">
                                            {activeQueries.length}
                                        </span>
                                    }
                                </div>
                            </TabsTrigger>
                            <TabsTrigger value="completed" className="px-10 rounded-xl font-bold text-sm data-[state=active]:bg-white data-[state=active]:text-slate-800 data-[state=active]:shadow-sm transition-all h-full text-slate-500">
                                Work History
                            </TabsTrigger>
                        </TabsList>
                    </div>

                    <TabsContent value="assigned">
                        {isLoading ? (
                            <div className="py-32 text-center">
                                <RefreshCw className="w-10 h-10 animate-spin text-orange-200 mx-auto mb-6" />
                                <p className="text-slate-400 font-bold uppercase tracking-widest text-[11px]">Syncing Field Data...</p>
                            </div>
                        ) : activeQueries.length === 0 ? (
                            <div className="py-24 text-center bg-white rounded-3xl border border-dashed border-gray-200 shadow-sm">
                                <div className="w-16 h-16 bg-orange-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
                                    <ShieldCheck className="w-8 h-8 text-orange-400" />
                                </div>
                                <h4 className="text-2xl font-bold text-slate-800 mb-2">Zero Pending Tasks</h4>
                                <p className="text-slate-500 font-medium max-w-sm mx-auto text-sm leading-relaxed">
                                    You're all caught up! Standby for new assignments from the municipal board.
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                                <AnimatePresence mode="popLayout">
                                    {activeQueries.map((query, index) => (
                                        <motion.div
                                            key={query.id}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: index * 0.05 }}
                                        >
                                            <ProviderQueryCard
                                                query={query}
                                                onOpenChat={(queryId, residentName) => setChatConfig({
                                                    isOpen: true,
                                                    queryId,
                                                    otherPartyName: residentName
                                                })}
                                                onUpdate={() => {
                                                    setSelectedQuery(query);
                                                    setShowUpdateModal(true);
                                                }}
                                            />
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                            </div>
                        )}
                    </TabsContent>

                    <TabsContent value="completed">
                        {completedQueries.length === 0 ? (
                            <div className="py-24 text-center bg-white rounded-3xl border border-dashed border-gray-200 shadow-sm">
                                <FileText className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                                <h4 className="text-2xl font-bold text-slate-400 mb-2">Archive Empty</h4>
                                <p className="text-slate-500 text-sm font-medium">Completed assignments will appear here for your records.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                                {completedQueries.map((query, index) => (
                                    <motion.div
                                        key={query.id}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: index * 0.05 }}
                                    >
                                        <ProviderQueryCard query={query} isCompleted />
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </TabsContent>
                </Tabs>
            </main>

            {/* Update Query Modal */}
            <AnimatePresence>
                {selectedQuery && showUpdateModal && (
                    <UpdateQueryModal
                        isOpen={showUpdateModal}
                        onClose={() => setShowUpdateModal(false)}
                        query={selectedQuery}
                        onSuccess={handleUpdateStatus}
                    />
                )}
            </AnimatePresence>

            {/* Chat Drawer */}
            <ChatDrawer
                isOpen={chatConfig.isOpen}
                onClose={() => setChatConfig({ ...chatConfig, isOpen: false })}
                queryId={chatConfig.queryId}
                currentUser={currentUser}
                otherPartyName={chatConfig.otherPartyName}
            />

            <style jsx global>{`
                .scrollbar-none::-webkit-scrollbar { display: none; }
                .scrollbar-none { -ms-overflow-style: none; scrollbar-width: none; }
                
                ::-webkit-scrollbar { width: 8px; }
                ::-webkit-scrollbar-track { background: #F9F9F7; }
                ::-webkit-scrollbar-thumb { background: #E2E8F0; border-radius: 10px; }
                ::-webkit-scrollbar-thumb:hover { background: #CBD5E1; }
            `}</style>
        </div>
    );
}
