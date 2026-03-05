import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../firebase/config';
import { User, Loader2, ArrowLeft } from 'lucide-react';
import { Button, Input, Label, Card, CardContent, Alert, AlertDescription } from '../../components/ui-minimal';
import { motion, AnimatePresence } from 'framer-motion';
import { collection, query, where, getDocs, doc, setDoc } from 'firebase/firestore';

export default function ResidentPortal() {
    const { currentUser, userRole, login, signup, loading: authLoading } = useAuth();
    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState('login');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Login
    const [accountNumber, setAccountNumber] = useState('');
    const [loginPassword, setLoginPassword] = useState('');

    // Registration
    const [regData, setRegData] = useState({
        full_name: '', email: '', phone: '', meter_number: '', account_number: '', address: '', password: ''
    });

    // Redirect to dashboard when user is logged in as Resident
    useEffect(() => {
        if (!authLoading && currentUser && userRole === 'Resident') {
            navigate('/dashboard', { replace: true });
        }
    }, [currentUser, userRole, authLoading, navigate]);

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const usersRef = collection(db, 'users');
            const trimmedInput = accountNumber.trim();

            const qMeter = query(usersRef, where('meterNumber', '==', trimmedInput));
            const qAccount = query(usersRef, where('accountNumber', '==', trimmedInput));

            const [snapMeter, snapAccount] = await Promise.all([getDocs(qMeter), getDocs(qAccount)]);
            const snapshot = !snapMeter.empty ? snapMeter : snapAccount;

            if (snapshot.empty) {
                setError('Account not found. Please register first.');
                setLoading(false);
                return;
            }

            const userData = snapshot.docs[0].data();
            if (!userData.email) {
                setError('Account configuration error: missing email. Please contact support.');
                setLoading(false);
                return;
            }

            await login(userData.email, loginPassword);
            // No need to navigate here — the useEffect will redirect after role is loaded
        } catch (err) {
            console.error('Login error:', err);
            if (err.code === 'auth/wrong-password') {
                setError('Incorrect password. Please try again.');
            } else if (err.code === 'auth/user-not-found') {
                setError('Account not found in authentication service.');
            } else if (err.code === 'auth/invalid-email') {
                setError('Invalid email address associated with this account.');
            } else {
                setError('Verification failed. Please check your credentials.');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const userEmail = regData.email || `${regData.meter_number || Date.now()}@resident.emalahleni.gov`;
            const password = regData.password;

            if (!password || password.length < 6) {
                setError('Password must be at least 6 characters.');
                setLoading(false);
                return;
            }

            const user = await signup(userEmail, password, regData.full_name);

            await setDoc(
                doc(db, 'users', user.uid),
                {
                    name: regData.full_name,
                    email: userEmail,
                    meterNumber: regData.meter_number,
                    accountNumber: regData.account_number,
                    phone: regData.phone,
                    role: 'Resident',
                    password: regData.password, // Added as requested
                    createdAt: new Date().toISOString()
                },
                { merge: true }
            );

            // No need to navigate here — the useEffect will redirect
        } catch (err) {
            setError(err.message || 'Registration failed.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    // Show loading if auth state is being determined
    if (authLoading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

    return (
        <div className="min-h-screen bg-[#F8FAFF] flex items-center justify-center p-6 font-sans">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-[500px]">
                <Card className="border-0 shadow-[0_10px_40px_-15px_rgba(0,0,0,0.1)] rounded-[2.5rem] overflow-hidden bg-white">
                    <div className="h-2 bg-[#4F80FF]" />
                    <CardContent className="p-12">
                        <Button variant="ghost" onClick={() => navigate('/')} className="flex items-center gap-2 mb-6">
                            <ArrowLeft className="w-5 h-5" /> Back to Landing
                        </Button>

                        <div className="flex flex-col items-center mb-10">
                            <div className="w-20 h-20 rounded-[1.5rem] bg-[#EBF1FF] flex items-center justify-center mb-6">
                                <User className="w-10 h-10 text-[#4F80FF]" />
                            </div>
                            <h1 className="text-3xl font-black text-[#1A1A1A] tracking-tight mb-2">Resident Portal</h1>
                            <p className="text-[#9BA3AF] font-medium text-lg">Login or register to access your account</p>
                        </div>

                        {/* Tabs */}
                        <div className="bg-[#F3F4F6] p-1.5 rounded-2xl flex mb-10">
                            <button
                                onClick={() => setActiveTab('login')}
                                className={`flex-1 py-3.5 rounded-xl font-bold text-lg transition-all ${activeTab === 'login' ? 'bg-white text-[#1A1A1A] shadow-sm' : 'text-[#6B7280] hover:text-[#1A1A1A]'}`}
                            >
                                Login
                            </button>
                            <button
                                onClick={() => setActiveTab('register')}
                                className={`flex-1 py-3.5 rounded-xl font-bold text-lg transition-all ${activeTab === 'register' ? 'bg-white text-[#1A1A1A] shadow-sm' : 'text-[#6B7280] hover:text-[#1A1A1A]'}`}
                            >
                                Register
                            </button>
                        </div>

                        {/* Error */}
                        <AnimatePresence mode="wait">
                            {error && (
                                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="mb-6">
                                    <Alert variant="destructive" className="rounded-2xl border-none bg-red-50 text-red-600">
                                        <AlertDescription className="font-bold text-sm tracking-tight">{error}</AlertDescription>
                                    </Alert>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Form */}
                        <form onSubmit={activeTab === 'login' ? handleLogin : handleRegister} className="space-y-8">
                            {activeTab === 'login' ? (
                                <div className="space-y-6">
                                    <div className="space-y-3">
                                        <Label className="text-xl font-black text-[#1A1A1A] ml-1">Meter or Account Number</Label>
                                        <Input
                                            placeholder="Enter your number"
                                            value={accountNumber}
                                            onChange={(e) => setAccountNumber(e.target.value)}
                                            className="h-16 bg-white border-[#E5E7EB] rounded-2xl px-6 text-lg focus:ring-4 focus:ring-[#4F80FF]/10 focus:border-[#4F80FF] transition-all placeholder:text-[#D1D5DB]"
                                            required
                                        />
                                    </div>
                                    <div className="space-y-3">
                                        <Label className="text-xl font-black text-[#1A1A1A] ml-1">Account Password</Label>
                                        <Input
                                            type="password"
                                            placeholder="••••••••"
                                            value={loginPassword}
                                            onChange={(e) => setLoginPassword(e.target.value)}
                                            className="h-16 bg-white border-[#E5E7EB] rounded-2xl px-6 text-lg focus:ring-4 focus:ring-[#4F80FF]/10 focus:border-[#4F80FF] transition-all placeholder:text-[#D1D5DB]"
                                            required
                                        />
                                    </div>
                                    <Button
                                        type="submit"
                                        disabled={loading || !accountNumber.trim() || !loginPassword.trim()}
                                        className="w-full h-16 bg-[#98AFFF] hover:bg-[#4F80FF] text-white text-xl font-bold rounded-2xl shadow-lg shadow-blue-100 transition-all active:scale-[0.98]"
                                    >
                                        {loading ? <Loader2 className="w-6 h-6 animate-spin mx-auto" /> : 'Login'}
                                    </Button>
                                </div>
                            ) : (
                                <div className="space-y-6 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                                    {['full_name', 'meter_number', 'account_number', 'email', 'password'].map((field, i) => (
                                        <div key={i} className="space-y-2">
                                            <Label className="text-sm font-black ml-1 uppercase tracking-widest text-[#9BA3AF]">{field.replace('_', ' ').toUpperCase()}</Label>
                                            <Input
                                                type={field === 'password' ? 'password' : 'text'}
                                                placeholder={field === 'email' ? 'john@example.com' : field === 'password' ? '••••••••' : field.replace('_', ' ')}
                                                value={regData[field]}
                                                onChange={(e) => setRegData({ ...regData, [field]: e.target.value })}
                                                className="h-14 border-[#E5E7EB] rounded-2xl px-5 transition-all"
                                                required
                                            />
                                        </div>
                                    ))}
                                    <Button
                                        type="submit"
                                        disabled={loading}
                                        className="w-full h-16 bg-[#4F80FF] hover:bg-[#3D6CE5] text-white text-xl font-bold rounded-2xl shadow-lg transition-all mt-4"
                                    >
                                        {loading ? <Loader2 className="w-6 h-6 animate-spin mx-auto" /> : 'Create Account'}
                                    </Button>
                                </div>
                            )}
                        </form>
                    </CardContent>
                </Card>
            </motion.div>
        </div>
    );
}