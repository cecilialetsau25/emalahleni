import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { db } from "../../firebase/config";

import {
    LogOut,
    Clock,
    CheckCircle2,
    Wrench,
    Users,
    TrendingUp,
    RefreshCw
} from "lucide-react";

import {
    Button,
    Card,
    CardContent,
    Badge,
    Tabs,
    TabsList,
    TabsTrigger,
    TabsContent
} from "../../components/ui-minimal";

import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";

import {
    collection,
    getDocs,
    orderBy,
    query as firestoreQuery,
    where
} from "firebase/firestore";

import AdminQueryCard from "../../components/admin/AdminQueryCard";
import ProviderManagement from "../../components/admin/ProviderManagement";
import ResidentManagement from "../../components/admin/ResidentManagement";
import AssignProviderModal from "../../components/admin/AssignProviderModal";
import EscalatedQueriesAlert from "../../components/admin/EscalatedQueriesAlert";
import EscalationSettings from "../../components/admin/EscalationSettings";
import { getEscalatedQueries } from "../../components/utils/escalationHelper";
import { getDept } from "../../constants/departments";
import { doc, getDoc } from "firebase/firestore";

export default function AdminDashboard() {

    const { currentUser, userRole, logout } = useAuth();
    const navigate = useNavigate();

    const [selectedQuery, setSelectedQuery] = useState(null);
    const [activeTab, setActiveTab] = useState("queries");
    const [queryFilter, setQueryFilter] = useState("pending");
    const [adminProfile, setAdminProfile] = useState(null);

    /* ===============================
       Verify Admin
    =============================== */

    useEffect(() => {
        if (userRole && userRole !== "Admin" && userRole !== "Super Admin") {
            navigate("/");
        }
    }, [userRole, navigate]);

    // Fetch Admin Profile
    useEffect(() => {
        const fetchProfile = async () => {
            if (currentUser?.uid) {
                const userDoc = await getDoc(doc(db, "users", currentUser.uid));
                if (userDoc.exists()) {
                    setAdminProfile(userDoc.data());
                }
            }
        };
        fetchProfile();
    }, [currentUser]);

    /* ===============================
       FIREBASE DATA
    =============================== */

    const { data: queries = [], isLoading: queriesLoading, refetch: refetchQueries } =
        useQuery({
            queryKey: ["queries", adminProfile?.department],
            queryFn: async () => {
                let q = firestoreQuery(
                    collection(db, "queries"),
                    orderBy("createdAt", "desc")
                );

                if (adminProfile?.department && userRole !== "Super Admin") {
                    q = firestoreQuery(
                        collection(db, "queries"),
                        where("department", "==", adminProfile.department),
                        orderBy("createdAt", "desc")
                    );
                }

                const snapshot = await getDocs(q);

                return snapshot.docs.map((doc) => ({
                    id: doc.id,
                    ...doc.data()
                }));
            }
        });

    const { data: providers = [], refetch: refetchProviders } = useQuery({
        queryKey: ["providers", adminProfile?.department],
        queryFn: async () => {
            let q = firestoreQuery(
                collection(db, "users"),
                where("role", "==", "Service Provider")
            );

            if (adminProfile?.department && userRole !== "Super Admin") {
                q = firestoreQuery(
                    collection(db, "users"),
                    where("role", "==", "Service Provider"),
                    where("department", "==", adminProfile.department)
                );
            }

            const snapshot = await getDocs(q);

            return snapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data()
            }));
        }
    });

    const { data: residents = [], refetch: refetchResidents } = useQuery({
        queryKey: ["residents"],
        queryFn: async () => {
            const q = firestoreQuery(
                collection(db, "users"),
                where("role", "==", "Resident")
            );

            const snapshot = await getDocs(q);

            return snapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data()
            }));
        }
    });

    const { data: escalationRules = [] } = useQuery({
        queryKey: ["escalationRules"],
        queryFn: async () => {
            const snapshot = await getDocs(collection(db, "escalationRules"));
            return snapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data()
            }));
        }
    });

    /* ===============================
       STATS
    =============================== */

    const deptInfo = getDept(adminProfile?.department);
    const escalatedQueries = getEscalatedQueries(queries, escalationRules);

    const pendingQueries = queries.filter(q => q.status === "pending");
    const activeQueries = queries.filter(q =>
        ["assigned", "in_progress"].includes(q.status)
    );
    const resolvedQueries = queries.filter(q =>
        ["resolved", "closed"].includes(q.status)
    );

    const stats = {
        pending: pendingQueries.length,
        active: activeQueries.length,
        resolved: resolvedQueries.length,
        providers: providers.filter(p => p.is_verified).length,
        escalated: escalatedQueries.length
    };

    const handleLogout = async () => {
        await logout();
        navigate("/");
    };

    /* ===============================
       UI
    =============================== */

    return (
        <div className="min-h-screen bg-slate-50">

            {/* HEADER */}

            <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
                <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">

                    <div className="flex items-center gap-4">
                        {deptInfo.icon && (
                            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${deptInfo.color} flex items-center justify-center shadow-lg shadow-amber-500/20`}>
                                <span className="text-xl">{deptInfo.icon}</span>
                            </div>
                        )}
                        <div>
                            <p className="font-bold text-slate-800 text-sm">
                                {deptInfo.label || "Admin Dashboard"}
                            </p>
                            <p className="text-xs text-slate-500">
                                Department Admin Dashboard
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="hidden md:block text-right">
                            <p className="text-sm font-medium text-slate-800">
                                {currentUser?.email}
                            </p>
                            <p className="text-xs text-slate-500">
                                Administrator
                            </p>
                        </div>

                        <Button variant="ghost" size="icon" onClick={handleLogout}>
                            <LogOut className="w-4 h-4" />
                        </Button>

                    </div>

                </div>
            </header>

            {/* MAIN */}

            <main className="max-w-7xl mx-auto px-4 py-6">

                {/* Escalation Alert */}

                <EscalatedQueriesAlert
                    escalatedQueries={escalatedQueries}
                    onViewAll={() => setActiveTab("escalated")}
                />

                {/* STATS */}

                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-6"
                >

                    {[
                        {
                            label: "Pending",
                            value: stats.pending,
                            icon: Clock,
                            bg: "bg-amber-100",
                            color: "text-amber-600"
                        },
                        {
                            label: "Active",
                            value: stats.active,
                            icon: Wrench,
                            bg: "bg-blue-100",
                            color: "text-blue-600"
                        },
                        {
                            label: "Resolved",
                            value: stats.resolved,
                            icon: CheckCircle2,
                            bg: "bg-green-100",
                            color: "text-green-600"
                        },
                        {
                            label: "Providers",
                            value: stats.providers,
                            icon: Users,
                            bg: "bg-purple-100",
                            color: "text-purple-600"
                        },
                        {
                            label: "Escalated",
                            value: stats.escalated,
                            icon: TrendingUp,
                            bg: "bg-red-100",
                            color: "text-red-600"
                        }
                    ].map((s, i) => {

                        const Icon = s.icon;

                        return (
                            <Card key={i}>
                                <CardContent className="p-4 flex items-center gap-3">

                                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${s.bg}`}>
                                        <Icon className={`w-5 h-5 ${s.color}`} />
                                    </div>

                                    <div>
                                        <p className="text-xs text-slate-500">{s.label}</p>
                                        <p className="text-lg font-bold text-slate-800">{s.value}</p>
                                    </div>

                                </CardContent>
                            </Card>
                        );
                    })}

                </motion.div>

                {/* TABS */}

                <Tabs value={activeTab} onValueChange={setActiveTab}>

                    <div className="flex items-center justify-between mb-6">

                        <TabsList>

                            <TabsTrigger value="queries">
                                Queries
                            </TabsTrigger>

                            <TabsTrigger value="escalated">
                                Escalated
                            </TabsTrigger>

                            <TabsTrigger value="providers">
                                Providers
                            </TabsTrigger>

                            <TabsTrigger value="residents">
                                Residents
                            </TabsTrigger>

                            <TabsTrigger value="settings">
                                Settings
                            </TabsTrigger>

                        </TabsList>

                        <Button
                            variant="outline"
                            onClick={() => {
                                refetchQueries();
                                refetchProviders();
                                refetchResidents();
                            }}
                        >
                            <RefreshCw className="w-4 h-4 mr-2" />
                            Refresh
                        </Button>

                    </div>

                    {/* QUERIES */}

                    <TabsContent value="queries">

                        <div className="flex gap-2 mb-6">
                            {[
                                { id: 'pending', label: 'Pending', count: stats.pending },
                                { id: 'active', label: 'Active', count: stats.active },
                                { id: 'completed', label: 'Completed', count: stats.resolved }
                            ].map(btn => (
                                <button
                                    key={btn.id}
                                    onClick={() => setQueryFilter(btn.id)}
                                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${queryFilter === btn.id
                                        ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
                                        : 'text-slate-500 hover:bg-slate-100'
                                        }`}
                                >
                                    {btn.label} ({btn.count})
                                </button>
                            ))}
                        </div>

                        {queriesLoading ? (
                            <div className="py-16 text-center">
                                <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2" />
                                Loading Queries...
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {queries
                                    .filter(q => {
                                        if (queryFilter === 'pending') return q.status === 'pending';
                                        if (queryFilter === 'active') return ['assigned', 'in_progress'].includes(q.status);
                                        if (queryFilter === 'completed') return ['resolved', 'closed'].includes(q.status);
                                        return true;
                                    })
                                    .map(q => (
                                        <AdminQueryCard
                                            key={q.id}
                                            query={q}
                                            onAssign={setSelectedQuery}
                                            onUpdate={refetchQueries}
                                        />
                                    ))}
                                {queries.filter(q => {
                                    if (queryFilter === 'pending') return q.status === 'pending';
                                    if (queryFilter === 'active') return ['assigned', 'in_progress'].includes(q.status);
                                    if (queryFilter === 'completed') return ['resolved', 'closed'].includes(q.status);
                                    return true;
                                }).length === 0 && (
                                        <div className="py-20 text-center bg-white rounded-2xl border border-slate-100 italic text-slate-400 text-sm font-medium">
                                            No {queryFilter} queries
                                        </div>
                                    )}
                            </div>
                        )}

                    </TabsContent>

                    {/* ESCALATED */}

                    <TabsContent value="escalated">

                        <div className="space-y-4">

                            {escalatedQueries.map(q => (
                                <AdminQueryCard
                                    key={q.id}
                                    query={q}
                                    onAssign={setSelectedQuery}
                                    onUpdate={refetchQueries}
                                />
                            ))}

                        </div>

                    </TabsContent>

                    {/* PROVIDERS */}

                    <TabsContent value="providers">
                        <ProviderManagement
                            providers={providers}
                            onRefresh={refetchProviders}
                        />
                    </TabsContent>

                    {/* RESIDENTS */}

                    <TabsContent value="residents">
                        <ResidentManagement
                            residents={residents}
                            onRefresh={refetchResidents}
                        />
                    </TabsContent>

                    {/* SETTINGS */}

                    <TabsContent value="settings">
                        <EscalationSettings />
                    </TabsContent>

                </Tabs>

            </main>

            {/* ASSIGN MODAL */}

            {selectedQuery && (
                <AssignProviderModal
                    query={selectedQuery}
                    providers={providers.filter(p => p.is_verified)}
                    onClose={() => setSelectedQuery(null)}
                    onSuccess={() => {
                        refetchQueries();
                        setSelectedQuery(null);
                    }}
                />
            )}

        </div>
    );
}