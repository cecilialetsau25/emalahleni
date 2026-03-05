import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../firebase/config';
import { Zap, ArrowLeft, Wrench, Loader2, AlertCircle, UserPlus, HardHat } from 'lucide-react';
import { Button, Input, Label, Card, CardContent, CardHeader, CardTitle, CardDescription, Alert, AlertDescription, Tabs, TabsList, TabsTrigger, TabsContent, Select, SelectItem } from '../../components/ui-minimal';
import { motion } from 'framer-motion';
import { collection, query, where, getDocs, doc, setDoc } from 'firebase/firestore';
import { DEPARTMENTS } from '../../constants/departments';

export default function ServiceProviderPortal() {
    const { currentUser, userRole, login, signup } = useAuth();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('login');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Redirection logic
    useEffect(() => {
        if (currentUser && userRole === 'Service Provider') {
            navigate(createPageUrl('ProviderDashboard'));
        }
    }, [currentUser, userRole, navigate]);

    // Login state
    const [loginSalaryNumber, setLoginSalaryNumber] = useState('');
    const [loginPassword, setLoginPassword] = useState('');

    // Registration state
    const [regData, setRegData] = useState({
        salary_number: '',
        full_name: '',
        phone: '',
        email: '',
        password: '',
        department: '',
        specialization: ''
    });

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const providersRef = collection(db, 'users');
            const q = query(providersRef, where('salaryNumber', '==', loginSalaryNumber.trim()));
            const snapshot = await getDocs(q);

            if (snapshot.empty) {
                setError('Salary number not found. Please register first.');
                setLoading(false);
                return;
            }

            const userData = snapshot.docs[0].data();

            if (!userData.is_verified) {
                setError('Your account is pending verification. Please wait for official approval.');
                setLoading(false);
                return;
            }

            await login(userData.email, loginPassword);
            navigate('/provider');
        } catch (err) {
            setError('Login failed. Please check your credentials.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        try {
            const providersRef = collection(db, 'users');
            const q = query(providersRef, where('salaryNumber', '==', regData.salary_number.trim()));
            const snapshot = await getDocs(q);

            if (!snapshot.empty) {
                setError('This salary number is already registered.');
                setLoading(false);
                return;
            }

            const userEmail = regData.email || `${regData.salary_number}@emalahleni.gov`;
            await signup(userEmail, regData.password, regData.full_name);

            const userSnapshot = await getDocs(query(collection(db, 'users'), where('email', '==', userEmail)));
            const userDocId = userSnapshot.docs[0].id;

            await setDoc(doc(db, 'users', userDocId), {
                name: regData.full_name,
                email: userEmail,
                salaryNumber: regData.salary_number.trim(),
                phone: regData.phone,
                departmentId: regData.department,
                specialization: regData.specialization,
                role: 'Service Provider',
                is_verified: false,
                status: 'offline',
                createdAt: new Date().toISOString()
            }, { merge: true });

            setSuccess('Registration successful! Please wait for admin verification.');
            setRegData({ salary_number: '', full_name: '', phone: '', email: '', password: '', department: '', specialization: '' });
        } catch (err) {
            setError(err.message);
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#F9F9F7] flex flex-col font-sans selection:bg-orange-100 selection:text-orange-900">
            {/* Screenshot Header Style */}
            <header className="bg-white border-b border-gray-100 sticky top-0 z-50 px-8 py-4">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <Link to="/" className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center shadow-md">
                            <Zap className="w-5 h-5 text-white" />
                        </div>
                        <span className="font-bold text-slate-800 text-lg">eMalahleni Electrical</span>
                    </Link>
                    <Link to="/">
                        <Button variant="ghost" size="sm" className="text-slate-600 hover:bg-gray-50 gap-2">
                            <ArrowLeft className="w-4 h-4" />
                            Back
                        </Button>
                    </Link>
                </div>
            </header>

            <div className="flex-1 flex items-center justify-center p-6 bg-gradient-to-b from-white to-[#FDF8F2]">
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full max-w-xl"
                >
                    <Card className="bg-white border-0 shadow-[0_20px_60px_-15px_rgba(255,165,0,0.1)] rounded-xl overflow-hidden">
                        {/* Persistent Orange Top Border */}
                        <div className="h-[6px] w-full bg-[#F59E0B]" />

                        <CardHeader className="text-center pt-10 pb-6">
                            <div className="w-16 h-16 rounded-2xl bg-[#FEF3C7] flex items-center justify-center mx-auto mb-6 shadow-sm">
                                <Wrench className="w-8 h-8 text-[#D97706]" />
                            </div>
                            <CardTitle className="text-3xl font-bold text-[#1E293B]">Service Provider Portal</CardTitle>
                            <CardDescription className="text-slate-400 text-base mt-2">
                                Login or register as a service provider
                            </CardDescription>
                        </CardHeader>

                        <CardContent className="px-10 pb-12">
                            <Tabs value={activeTab} onValueChange={setActiveTab}>
                                <TabsList className="grid w-full grid-cols-2 mb-8 bg-[#F1F5F9] p-1 rounded-lg h-12">
                                    <TabsTrigger value="login" className="rounded-md font-bold text-sm data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-[#1E293B] text-slate-500">
                                        Login
                                    </TabsTrigger>
                                    <TabsTrigger value="register" className="rounded-md font-bold text-sm data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-[#1E293B] text-slate-500">
                                        Register
                                    </TabsTrigger>
                                </TabsList>

                                <TabsContent value="login">
                                    <form onSubmit={handleLogin} className="space-y-6">
                                        {error && (
                                            <Alert variant="destructive" className="bg-red-50 border-red-100 text-red-600 rounded-xl">
                                                <AlertCircle className="h-4 w-4" />
                                                <AlertDescription className="font-medium">{error}</AlertDescription>
                                            </Alert>
                                        )}

                                        <div className="space-y-2">
                                            <Label className="text-sm font-bold text-[#334155] ml-1">Salary Number (6 digits)</Label>
                                            <Input
                                                className="bg-white border-gray-200 focus:border-orange-500 focus:ring-orange-500 h-12 rounded-lg text-slate-800 font-medium placeholder:text-slate-300 transition-all"
                                                placeholder="Enter your 6-digit salary number"
                                                value={loginSalaryNumber}
                                                onChange={(e) => setLoginSalaryNumber(e.target.value)}
                                                maxLength={6}
                                                required
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label className="text-sm font-bold text-[#334155] ml-1">Password</Label>
                                            <Input
                                                className="bg-white border-gray-200 focus:border-orange-500 focus:ring-orange-500 h-12 rounded-lg text-slate-800 font-medium placeholder:text-slate-300 transition-all"
                                                type="password"
                                                placeholder="••••••••"
                                                value={loginPassword}
                                                onChange={(e) => setLoginPassword(e.target.value)}
                                                required
                                            />
                                        </div>

                                        <Button
                                            type="submit"
                                            className="w-full h-14 bg-[#FDBA74] hover:bg-[#F97316] text-white font-bold text-lg rounded-lg shadow-md transition-all active:scale-[0.98] mt-4"
                                            disabled={loading}
                                        >
                                            {loading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : 'Login'}
                                        </Button>
                                    </form>
                                </TabsContent>

                                <TabsContent value="register">
                                    <form onSubmit={handleRegister} className="space-y-5 max-h-[450px] overflow-y-auto pr-2 custom-light-scrollbar">
                                        {error && (
                                            <Alert variant="destructive" className="bg-red-50 border-red-100 text-red-600 rounded-xl">
                                                <AlertCircle className="h-4 w-4" />
                                                <AlertDescription className="font-medium">{error}</AlertDescription>
                                            </Alert>
                                        )}
                                        {success && (
                                            <Alert className="bg-green-50 border-green-100 text-green-600 rounded-xl">
                                                <UserPlus className="h-4 w-4" />
                                                <AlertDescription className="font-medium">{success}</AlertDescription>
                                            </Alert>
                                        )}

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label className="text-sm font-bold text-[#334155] ml-1">Salary ID</Label>
                                                <Input
                                                    className="bg-white border-gray-200 h-12 rounded-lg text-slate-800 font-medium"
                                                    placeholder="123456"
                                                    value={regData.salary_number}
                                                    onChange={(e) => setRegData({ ...regData, salary_number: e.target.value })}
                                                    maxLength={6}
                                                    required
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label className="text-sm font-bold text-[#334155] ml-1">Full Name</Label>
                                                <Input
                                                    className="bg-white border-gray-200 h-12 rounded-lg text-slate-800 font-medium"
                                                    placeholder="John Doe"
                                                    value={regData.full_name}
                                                    onChange={(e) => setRegData({ ...regData, full_name: e.target.value })}
                                                    required
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <Label className="text-sm font-bold text-[#334155] ml-1">Official Email</Label>
                                            <Input
                                                className="bg-white border-gray-200 h-12 rounded-lg text-slate-800 font-medium"
                                                type="email"
                                                placeholder="p.personnel@emalahleni.gov"
                                                value={regData.email}
                                                onChange={(e) => setRegData({ ...regData, email: e.target.value })}
                                                required
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label className="text-sm font-bold text-[#334155] ml-1">Department</Label>
                                            <Select
                                                value={regData.department}
                                                onValueChange={(value) => setRegData({ ...regData, department: value })}
                                                placeholder="Select your unit"
                                            >
                                                {DEPARTMENTS.map(dept => (
                                                    <SelectItem key={dept.id} value={dept.id}>
                                                        <div className="flex items-center gap-3">
                                                            <span className="text-lg">{dept.icon}</span>
                                                            <span className="font-medium">{dept.label}</span>
                                                        </div>
                                                    </SelectItem>
                                                ))}
                                            </Select>
                                        </div>

                                        <div className="space-y-2">
                                            <Label className="text-sm font-bold text-[#334155] ml-1">Specialization</Label>
                                            <div className="relative">
                                                <Input
                                                    className="bg-white border-gray-200 h-12 rounded-lg pl-10 text-slate-800 font-medium"
                                                    placeholder="e.g. High Voltage Repairs"
                                                    value={regData.specialization}
                                                    onChange={(e) => setRegData({ ...regData, specialization: e.target.value })}
                                                    required
                                                />
                                                <HardHat className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <Label className="text-sm font-bold text-[#334155] ml-1">Password</Label>
                                            <Input
                                                className="bg-white border-gray-200 h-12 rounded-lg text-slate-800 font-medium"
                                                type="password"
                                                placeholder="Create a secure password"
                                                value={regData.password}
                                                onChange={(e) => setRegData({ ...regData, password: e.target.value })}
                                                required
                                            />
                                        </div>

                                        <Button
                                            type="submit"
                                            className="w-full h-14 bg-gradient-to-r from-orange-400 to-orange-500 hover:from-orange-500 hover:to-orange-600 text-white font-bold text-lg rounded-lg shadow-md mt-4 transition-all active:scale-[0.98]"
                                            disabled={loading}
                                        >
                                            {loading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : 'Register for Portal'}
                                        </Button>
                                    </form>
                                </TabsContent>
                            </Tabs>
                        </CardContent>
                    </Card>
                </motion.div>
            </div>

            <style jsx global>{`
                .custom-light-scrollbar::-webkit-scrollbar { width: 4px; }
                .custom-light-scrollbar::-webkit-scrollbar-track { background: #F1F5F9; border-radius: 10px; }
                .custom-light-scrollbar::-webkit-scrollbar-thumb { background: #CBD5E1; border-radius: 10px; }
                .custom-light-scrollbar::-webkit-scrollbar-thumb:hover { background: #94A3B8; }
            `}</style>
        </div>
    );
}
