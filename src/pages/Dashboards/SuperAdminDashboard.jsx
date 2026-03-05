import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { db, firebaseConfig } from "../../firebase/config";
import { getApps, initializeApp } from "firebase/app";
import { getAuth, createUserWithEmailAndPassword, updateProfile, sendPasswordResetEmail, setPersistence, inMemoryPersistence } from "firebase/auth";

// Create a secondary app for creating users without signing out the Super Admin
const secondaryApp = getApps().find(app => app.name === "SecondaryApp")
    || initializeApp(firebaseConfig, "SecondaryApp");
const secondaryAuth = getAuth(secondaryApp);

// Ensure secondary auth doesn't disrupt the main session
setPersistence(secondaryAuth, inMemoryPersistence);

import {
    Shield,
    LogOut,
    UserPlus,
    Users,
    Wrench,
    Building2,
    Loader2
} from "lucide-react";

import {
    Button,
    Card,
    CardContent,
    Input,
    Label,
    Badge,
    Dialog,
    DialogContent,
    Tabs,
    TabsList,
    TabsTrigger,
    TabsContent,
    Select,
    SelectItem
} from "../../components/ui-minimal";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import {
    collection,
    getDocs,
    query,
    orderBy,
    addDoc,
    doc,
    updateDoc
} from "firebase/firestore";

import { motion } from "framer-motion";

import { DEPARTMENTS } from "../../constants/departments";

export default function SuperAdminDashboard() {

    const { currentUser, userRole, logout } = useAuth();
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const [activeTab, setActiveTab] = useState("departments");
    const [deptFilter, setDeptFilter] = useState("all");

    const [showAddAdmin, setShowAddAdmin] = useState(false);
    const [showAddProvider, setShowAddProvider] = useState(false);

    const [adminData, setAdminData] = useState({
        email: "",
        full_name: "",
        department: "",
        password: ""
    });

    const [providerData, setProviderData] = useState({
        salary_number: "",
        full_name: "",
        phone: "",
        email: "",
        department: "",
        specialization: "",
        password: ""
    });

    // 🔐 Security check
    useEffect(() => {

        if (
            userRole &&
            userRole !== "Super Admin" &&
            currentUser?.email !== "cmletsau@gmail.com"
        ) {
            navigate("/");
        }

    }, [userRole, currentUser, navigate]);

    /*
    =========================
    FIREBASE DATA
    =========================
    */

    const { data: allQueries = [], isLoading: queriesLoading } = useQuery({

        queryKey: ["allQueries"],

        queryFn: async () => {

            const q = query(
                collection(db, "queries"),
                orderBy("createdAt", "desc")
            );

            const snapshot = await getDocs(q);

            return snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
        },

        enabled: !!currentUser

    });


    const { data: allUsers = [], isLoading: usersLoading } = useQuery({

        queryKey: ["allUsers"],

        queryFn: async () => {

            const snapshot = await getDocs(collection(db, "users"));

            return snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
        },

        enabled: !!currentUser

    });

    /*
    =========================
    FILTER USERS
    =========================
    */

    const allAdmins = useMemo(
        () => allUsers.filter(u => ["Admin", "Super Admin"].includes(u.role)),
        [allUsers]
    );

    const allProviders = useMemo(
        () => allUsers.filter(u => u.role === "Service Provider"),
        [allUsers]
    );

    const filteredAdmins =
        deptFilter === "all"
            ? allAdmins
            : allAdmins.filter(a => a.department === deptFilter);

    const filteredProviders =
        deptFilter === "all"
            ? allProviders
            : allProviders.filter(p => p.department === deptFilter);

    /*
    =========================
    STATS
    =========================
    */

    const deptStats = DEPARTMENTS.map(dept => ({

        ...dept,

        queryCount: allQueries.filter(q => q.department === dept.id).length,

        adminCount: allAdmins.filter(a => a.department === dept.id).length,

        providerCount: allProviders.filter(p => p.department === dept.id).length

    }));


    /*
    =========================
    MUTATIONS
    =========================
    */

    const [error, setError] = useState(null);

    const addAdminMutation = useMutation({

        mutationFn: async (data) => {
            setError(null);
            const { email, password, full_name, ...rest } = data;

            try {
                // 1. Create Auth User using secondary auth
                const userCredential = await createUserWithEmailAndPassword(secondaryAuth, email, password);
                const uid = userCredential.user.uid;

                // 2. Set Display Name
                await updateProfile(userCredential.user, { displayName: full_name });

                // 3. Create Firestore Document with the same UID
                const { doc, setDoc } = await import("firebase/firestore");
                await setDoc(doc(db, "users", uid), {
                    uid,
                    email,
                    full_name,
                    ...rest,
                    role: "Admin",
                    createdAt: new Date()
                });

                // 4. Send Password Reset Email for onboarding
                await sendPasswordResetEmail(secondaryAuth, email);

                // 5. Sign out (clean up)
                await secondaryAuth.signOut();
            } catch (err) {
                console.error("Auth Error:", err);
                if (err.code === 'auth/email-already-in-use') {
                    throw new Error("This email is already registered.");
                } else if (err.code === 'auth/weak-password') {
                    throw new Error("Password is too weak (min 6 chars).");
                } else {
                    throw new Error(err.message || "Failed to create account.");
                }
            }
        },

        onSuccess: () => {
            queryClient.invalidateQueries(["allUsers"]);
            setShowAddAdmin(false);
            setAdminData({
                email: "",
                full_name: "",
                department: "",
                password: ""
            });
        }

    });
    const addProviderMutation = useMutation({

        mutationFn: async (data) => {
            setError(null);
            const { email, password, full_name, ...rest } = data;

            try {
                // 1. Create Auth User
                const userCredential = await createUserWithEmailAndPassword(secondaryAuth, email, password);
                const uid = userCredential.user.uid;

                // 2. Set Display Name
                await updateProfile(userCredential.user, { displayName: full_name });

                // 3. Create Firestore Document
                const { doc, setDoc } = await import("firebase/firestore");
                await setDoc(doc(db, "users", uid), {
                    uid,
                    email,
                    full_name,
                    ...rest,
                    role: "Service Provider",
                    createdAt: new Date()
                });

                // 4. Send Password Reset Email
                await sendPasswordResetEmail(secondaryAuth, email);

                // 5. Sign out
                await secondaryAuth.signOut();
            } catch (err) {
                console.error("Auth Error:", err);
                if (err.code === 'auth/email-already-in-use') {
                    throw new Error("This email is already registered.");
                } else if (err.code === 'auth/weak-password') {
                    throw new Error("Password is too weak (min 6 chars).");
                } else {
                    throw new Error(err.message || "Failed to create account.");
                }
            }
        },

        onSuccess: () => {
            queryClient.invalidateQueries(["allUsers"]);
            setShowAddProvider(false);
            setProviderData({
                salary_number: "",
                full_name: "",
                phone: "",
                email: "",
                department: "",
                specialization: "",
                password: ""
            });
        }

    });

    const updateUserMutation = useMutation({
        mutationFn: async ({ userId, data }) => {
            const userRef = doc(db, "users", userId);
            await updateDoc(userRef, data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries(["allUsers"]);
        }
    });

    if (queriesLoading || usersLoading)
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="animate-spin w-6 h-6 text-purple-600" />
            </div>
        );

    return (

        <div className="min-h-screen bg-slate-50">

            {/* HEADER */}

            <header className="bg-white border-b border-slate-200 sticky top-0 z-40">

                <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">

                    <div className="flex items-center gap-3">

                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-purple-700 flex items-center justify-center">
                            <Shield className="w-5 h-5 text-white" />
                        </div>

                        <div>
                            <p className="font-bold text-slate-800">
                                Super Admin Dashboard
                            </p>

                            <p className="text-xs text-purple-600">
                                System Management
                            </p>
                        </div>

                    </div>


                    <div className="flex items-center gap-3">

                        <div className="hidden md:block text-right">

                            <p className="text-sm font-medium text-slate-800">
                                {currentUser?.email}
                            </p>

                            <p className="text-xs text-purple-600">
                                Super Administrator
                            </p>

                        </div>

                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={logout}
                        >
                            <LogOut className="w-4 h-4" />
                        </Button>

                    </div>

                </div>

            </header>


            {/* MAIN */}

            <main className="max-w-7xl mx-auto px-4 py-6">

                <Tabs value={activeTab} onValueChange={setActiveTab}>

                    <TabsList className="mb-6">

                        <TabsTrigger value="departments">
                            <Building2 className="w-4 h-4 mr-1.5" />
                            Departments
                        </TabsTrigger>

                        <TabsTrigger value="admins">
                            <Users className="w-4 h-4 mr-1.5" />
                            Admins
                        </TabsTrigger>

                        <TabsTrigger value="providers">
                            <Wrench className="w-4 h-4 mr-1.5" />
                            Providers
                        </TabsTrigger>

                    </TabsList>


                    {/* DEPARTMENTS */}

                    <TabsContent value="departments">

                        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">

                            {deptStats.map(dept => (

                                <motion.div
                                    key={dept.id}
                                    whileHover={{ scale: 1.03 }}
                                >

                                    <Card className="border-0 shadow-sm">

                                        <CardContent className="p-4">

                                            <div className="text-2xl mb-2">
                                                {dept.icon}
                                            </div>

                                            <p className="text-sm font-semibold">
                                                {dept.label}
                                            </p>

                                            <div className="grid grid-cols-3 mt-3 text-center text-sm">

                                                <div>
                                                    <p className="font-bold">
                                                        {dept.queryCount}
                                                    </p>
                                                    <p className="text-xs text-slate-400">
                                                        Queries
                                                    </p>
                                                </div>

                                                <div>
                                                    <p className="font-bold text-purple-700">
                                                        {dept.adminCount}
                                                    </p>
                                                    <p className="text-xs text-slate-400">
                                                        Admins
                                                    </p>
                                                </div>

                                                <div>
                                                    <p className="font-bold text-blue-700">
                                                        {dept.providerCount}
                                                    </p>
                                                    <p className="text-xs text-slate-400">
                                                        Providers
                                                    </p>
                                                </div>

                                            </div>

                                        </CardContent>

                                    </Card>

                                </motion.div>

                            ))}

                        </div>

                    </TabsContent>


                    {/* ADMINS */}

                    <TabsContent value="admins">

                        <div className="flex flex-wrap gap-2 mb-6">
                            <Button
                                variant={deptFilter === "all" ? "default" : "outline"}
                                size="sm"
                                onClick={() => setDeptFilter("all")}
                                className={deptFilter === "all" ? "bg-purple-600" : ""}
                            >
                                All
                            </Button>
                            {DEPARTMENTS.map(dept => (
                                <Button
                                    key={dept.id}
                                    variant={deptFilter === dept.id ? "default" : "outline"}
                                    size="sm"
                                    onClick={() => setDeptFilter(dept.id)}
                                    className={deptFilter === dept.id ? "bg-purple-600" : ""}
                                >
                                    <span className="mr-1.5">{dept.icon}</span>
                                    {dept.short}
                                </Button>
                            ))}
                        </div>

                        <div className="flex justify-between items-center mb-4">

                            <h2 className="text-lg font-bold text-slate-800">
                                Admin Management
                            </h2>

                            <Button
                                onClick={() => setShowAddAdmin(true)}
                                className="bg-purple-600 hover:bg-purple-700 text-white shadow-sm"
                            >
                                <UserPlus className="w-4 h-4 mr-2" />
                                Add Admin
                            </Button>

                        </div>


                        <div className="space-y-3">

                            {filteredAdmins.map(admin => (

                                <Card
                                    key={admin.id}
                                    className="border-0 shadow-sm"
                                >

                                    <CardContent className="p-4 flex items-center justify-between">

                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold">
                                                {admin.full_name?.charAt(0) || "A"}
                                            </div>
                                            <div>
                                                <p className="font-semibold text-slate-800">
                                                    {admin.full_name}
                                                </p>
                                                <p className="text-sm text-slate-500">
                                                    {admin.email}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            {admin.department && (
                                                <Badge
                                                    className={`${DEPARTMENTS.find(d => d.id === admin.department)?.bg || "bg-slate-100"} ${DEPARTMENTS.find(d => d.id === admin.department)?.textColor || "text-slate-700"} border-0`}
                                                >
                                                    <span className="mr-1">{DEPARTMENTS.find(d => d.id === admin.department)?.icon}</span>
                                                    {DEPARTMENTS.find(d => d.id === admin.department)?.short}
                                                </Badge>
                                            )}

                                            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-100">
                                                {admin.role}
                                            </Badge>

                                            <div className="w-48">
                                                <Select
                                                    value={admin.department || ""}
                                                    onValueChange={(val) => updateUserMutation.mutate({
                                                        userId: admin.id,
                                                        data: { department: val }
                                                    })}
                                                >
                                                    <SelectItem value="">Assign Dept</SelectItem>
                                                    {DEPARTMENTS.map(dept => (
                                                        <SelectItem key={dept.id} value={dept.id}>
                                                            {dept.icon} {dept.short}
                                                        </SelectItem>
                                                    ))}
                                                </Select>
                                            </div>
                                        </div>

                                    </CardContent>

                                </Card>

                            ))}

                        </div>

                    </TabsContent>


                    {/* PROVIDERS */}

                    <TabsContent value="providers">

                        <div className="flex flex-wrap gap-2 mb-6">
                            <Button
                                variant={deptFilter === "all" ? "default" : "outline"}
                                size="sm"
                                onClick={() => setDeptFilter("all")}
                                className={deptFilter === "all" ? "bg-purple-600" : ""}
                            >
                                All
                            </Button>
                            {DEPARTMENTS.map(dept => (
                                <Button
                                    key={dept.id}
                                    variant={deptFilter === dept.id ? "default" : "outline"}
                                    size="sm"
                                    onClick={() => setDeptFilter(dept.id)}
                                    className={deptFilter === dept.id ? "bg-purple-600" : ""}
                                >
                                    <span className="mr-1.5">{dept.icon}</span>
                                    {dept.short}
                                </Button>
                            ))}
                        </div>

                        <div className="flex justify-between items-center mb-4">

                            <h2 className="text-lg font-bold text-slate-800">
                                Service Providers
                            </h2>

                            <Button
                                onClick={() => setShowAddProvider(true)}
                                className="bg-purple-600 hover:bg-purple-700 text-white shadow-sm"
                            >
                                <UserPlus className="w-4 h-4 mr-2" />
                                Add Provider
                            </Button>

                        </div>


                        <div className="space-y-3">

                            {filteredProviders.map(provider => (

                                <Card
                                    key={provider.id}
                                    className="border-0 shadow-sm"
                                >

                                    <CardContent className="p-4 flex items-center justify-between">

                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold">
                                                {provider.full_name?.charAt(0) || "P"}
                                            </div>
                                            <div>
                                                <p className="font-semibold text-slate-800">
                                                    {provider.full_name}
                                                </p>
                                                <p className="text-sm text-slate-500">
                                                    {provider.phone} • {provider.salary_number}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            {provider.department && (
                                                <Badge
                                                    className={`${DEPARTMENTS.find(d => d.id === provider.department)?.bg || "bg-slate-100"} ${DEPARTMENTS.find(d => d.id === provider.department)?.textColor || "text-slate-700"} border-0`}
                                                >
                                                    <span className="mr-1">{DEPARTMENTS.find(d => d.id === provider.department)?.icon}</span>
                                                    {DEPARTMENTS.find(d => d.id === provider.department)?.short}
                                                </Badge>
                                            )}

                                            <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-100">
                                                {provider.specialization || "Provider"}
                                            </Badge>

                                            <div className="w-48">
                                                <Select
                                                    value={provider.department || ""}
                                                    onValueChange={(val) => updateUserMutation.mutate({
                                                        userId: provider.id,
                                                        data: { department: val }
                                                    })}
                                                >
                                                    <SelectItem value="">Assign Dept</SelectItem>
                                                    {DEPARTMENTS.map(dept => (
                                                        <SelectItem key={dept.id} value={dept.id}>
                                                            {dept.icon} {dept.short}
                                                        </SelectItem>
                                                    ))}
                                                </Select>
                                            </div>
                                        </div>

                                    </CardContent>

                                </Card>

                            ))}

                        </div>

                    </TabsContent>

                </Tabs>

            </main>


            {/* ADD ADMIN DIALOG */}
            <Dialog open={showAddAdmin} onOpenChange={setShowAddAdmin}>
                <DialogContent title="Add System Admin" className="max-w-md">
                    <div className="space-y-4 py-2">
                        {addAdminMutation.error && (
                            <div className="p-3 rounded-lg bg-red-50 text-red-600 text-xs font-semibold border border-red-100 animate-in fade-in zoom-in">
                                {addAdminMutation.error.message}
                            </div>
                        )}
                        <div className="space-y-2">
                            <Label>Full Name</Label>
                            <Input
                                placeholder="John Doe"
                                value={adminData.full_name}
                                onChange={(e) => setAdminData({ ...adminData, full_name: e.target.value })}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>Email Address</Label>
                            <Input
                                type="email"
                                placeholder="admin@example.com"
                                value={adminData.email}
                                onChange={(e) => setAdminData({ ...adminData, email: e.target.value })}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>Temporary Password</Label>
                            <Input
                                type="password"
                                placeholder="Set initial password"
                                value={adminData.password}
                                onChange={(e) => setAdminData({ ...adminData, password: e.target.value })}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>Department Perspective</Label>
                            <Select
                                value={adminData.department}
                                onValueChange={(val) => setAdminData({ ...adminData, department: val })}
                            >
                                <SelectItem value="">Select Department</SelectItem>
                                {DEPARTMENTS.map(dept => (
                                    <SelectItem key={dept.id} value={dept.id}>
                                        {dept.icon} {dept.label}
                                    </SelectItem>
                                ))}
                            </Select>
                        </div>

                        <div className="flex justify-end gap-3 mt-6">
                            <Button variant="outline" onClick={() => setShowAddAdmin(false)}>
                                Cancel
                            </Button>
                            <Button
                                className="bg-purple-600 hover:bg-purple-700 text-white"
                                onClick={() => addAdminMutation.mutate(adminData)}
                                disabled={addAdminMutation.isPending || !adminData.email || !adminData.department || !adminData.password}
                            >
                                {addAdminMutation.isPending ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    "Create Admin Account"
                                )}
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>


            {/* ADD PROVIDER DIALOG */}
            <Dialog open={showAddProvider} onOpenChange={setShowAddProvider}>
                <DialogContent title="Add Service Provider" className="max-w-md">
                    <div className="space-y-4 py-2">
                        {addProviderMutation.error && (
                            <div className="p-3 rounded-lg bg-red-50 text-red-600 text-xs font-semibold border border-red-100 animate-in fade-in zoom-in">
                                {addProviderMutation.error.message}
                            </div>
                        )}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Full Name</Label>
                                <Input
                                    placeholder="Jane Smith"
                                    value={providerData.full_name}
                                    onChange={(e) => setProviderData({ ...providerData, full_name: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Salary Number</Label>
                                <Input
                                    placeholder="EMP123"
                                    value={providerData.salary_number}
                                    onChange={(e) => setProviderData({ ...providerData, salary_number: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Email</Label>
                                <Input
                                    type="email"
                                    placeholder="provider@example.com"
                                    value={providerData.email}
                                    onChange={(e) => setProviderData({ ...providerData, email: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Phone</Label>
                                <Input
                                    placeholder="012 345 6789"
                                    value={providerData.phone}
                                    onChange={(e) => setProviderData({ ...providerData, phone: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Initial Password</Label>
                            <Input
                                type="password"
                                placeholder="Technician password"
                                value={providerData.password}
                                onChange={(e) => setProviderData({ ...providerData, password: e.target.value })}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>Department</Label>
                            <Select
                                value={providerData.department}
                                onValueChange={(val) => setProviderData({ ...providerData, department: val })}
                            >
                                <SelectItem value="">Select Department</SelectItem>
                                {DEPARTMENTS.map(dept => (
                                    <SelectItem key={dept.id} value={dept.id}>
                                        {dept.icon} {dept.label}
                                    </SelectItem>
                                ))}
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label>Specialization</Label>
                            <Input
                                placeholder="e.g. Electrician, Plumber"
                                value={providerData.specialization}
                                onChange={(e) => setProviderData({ ...providerData, specialization: e.target.value })}
                            />
                        </div>

                        <div className="flex justify-end gap-3 mt-6">
                            <Button variant="outline" onClick={() => setShowAddProvider(false)}>
                                Cancel
                            </Button>
                            <Button
                                className="bg-purple-600 hover:bg-purple-700 text-white"
                                onClick={() => addProviderMutation.mutate(providerData)}
                                disabled={addProviderMutation.isPending || !providerData.email || !providerData.department || !providerData.password}
                            >
                                {addProviderMutation.isPending ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    "Create Provider Account"
                                )}
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

        </div>

    );

}