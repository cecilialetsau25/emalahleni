import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';
import { useAuth } from '../../context/AuthContext';
import { Zap, ArrowLeft, Shield, Loader2, AlertCircle, Mail, Lock, CheckCircle2 } from 'lucide-react';
import { Button, Card, CardContent, Input, Label, Alert, AlertDescription } from '../../components/ui-minimal';
import { motion, AnimatePresence } from 'framer-motion';

export default function SuperAdminLogin() {
    const { currentUser, userRole, login } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [authLoading, setAuthLoading] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    // Auto-redirect if already authorized
    useEffect(() => {
        const checkAuth = async () => {
            if (currentUser) {
                if (currentUser.email === 'cmletsau@gmail.com' || userRole === 'Super Admin') {
                    setSuccess(true);
                    setTimeout(() => navigate('/super-admin'), 800);
                } else {
                    setError('Unauthorized access. This portal is restricted to system owners.');
                }
            }
            setLoading(false);
        };
        checkAuth();
    }, [currentUser, userRole, navigate]);

    const handleLogin = async (e) => {
        e.preventDefault();
        setAuthLoading(true);
        setError('');
        try {
            const user = await login(email, password);
            // The AuthContext will update currentUser, triggering the useEffect redirect
            if (user.email !== 'cmletsau@gmail.com' && userRole !== 'Super Admin') {
                // Double check role if login doesn't immediately set it
                // But login in AuthContext should handle it
            }
        } catch (err) {
            setError('Invalid credentials. Access to the Root Terminal denied.');
        } finally {
            setAuthLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-white">
                <div className="w-16 h-16 rounded-2xl bg-purple-50 flex items-center justify-center mb-4 transition-all">
                    <Shield className="w-8 h-8 text-purple-600 animate-pulse" />
                </div>
                <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Verifying Security protocols...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 relative overflow-hidden">
            {/* Background Decorative Elements */}
            <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-100/50 rounded-full blur-[120px]" />
            <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-100/30 rounded-full blur-[120px]" />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-[440px] relative z-10"
            >
                <div className="text-center mb-10">
                    <Link to="/" className="inline-flex items-center gap-3 mb-6 hover:opacity-80 transition-opacity">
                        <div className="w-12 h-12 rounded-xl bg-purple-600 flex items-center justify-center shadow-lg shadow-purple-200">
                            <Shield className="w-6 h-6 text-white" />
                        </div>
                        <span className="font-black text-2xl text-slate-900 tracking-tight">System Master</span>
                    </Link>
                    <h2 className="text-slate-400 font-bold uppercase tracking-[0.2em] text-[11px]">eMalahleni Secure Gateway</h2>
                </div>

                <Card className="border-0 shadow-2xl shadow-purple-200/50 overflow-hidden rounded-[2.5rem] bg-white">
                    <CardContent className="p-10 space-y-8">
                        <AnimatePresence mode="wait">
                            {success ? (
                                <motion.div
                                    key="success"
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="py-12 text-center space-y-4"
                                >
                                    <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto text-green-500">
                                        <CheckCircle2 className="w-12 h-12" />
                                    </div>
                                    <div>
                                        <h3 className="text-2xl font-black text-slate-900 tracking-tight">Identity Verified</h3>
                                        <p className="text-slate-400 font-medium text-sm">Initializing administrative session...</p>
                                    </div>
                                </motion.div>
                            ) : (
                                <motion.form
                                    key="login-form"
                                    onSubmit={handleLogin}
                                    className="space-y-6"
                                >
                                    <div className="text-center space-y-2 mb-4">
                                        <h3 className="text-2xl font-black text-slate-900 tracking-tight">Root Authentication</h3>
                                        <p className="text-slate-500 text-sm font-medium">Verify your credentials to enter the terminal.</p>
                                    </div>

                                    {error && (
                                        <Alert variant="destructive" className="rounded-2xl bg-red-50 border-red-100 text-red-600 py-4">
                                            <AlertCircle className="h-4 w-4" />
                                            <AlertDescription className="font-bold text-xs leading-none">{error}</AlertDescription>
                                        </Alert>
                                    )}

                                    <div className="space-y-5">
                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">System Identifier</Label>
                                            <div className="relative group">
                                                <Input
                                                    type="email"
                                                    placeholder="owner@emalahleni.gov.za"
                                                    value={email}
                                                    onChange={(e) => setEmail(e.target.value)}
                                                    required
                                                    className="h-14 bg-slate-50 border-slate-100 rounded-2xl pl-12 focus:ring-purple-500 transition-all font-bold text-slate-900"
                                                />
                                                <Mail className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-purple-500 transition-colors" />
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Access Cipher</Label>
                                            <div className="relative group">
                                                <Input
                                                    type="password"
                                                    placeholder="••••••••••••"
                                                    value={password}
                                                    onChange={(e) => setPassword(e.target.value)}
                                                    required
                                                    className="h-14 bg-slate-50 border-slate-100 rounded-2xl pl-12 focus:ring-purple-500 transition-all font-bold text-slate-900"
                                                />
                                                <Lock className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-purple-500 transition-colors" />
                                            </div>
                                        </div>
                                    </div>

                                    <Button
                                        type="submit"
                                        disabled={authLoading}
                                        className="w-full h-16 bg-purple-600 hover:bg-purple-700 text-white rounded-2xl font-black text-lg shadow-xl shadow-purple-200 transition-all active:scale-[0.98]"
                                    >
                                        {authLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : 'Enter Secure Terminal'}
                                    </Button>

                                    <div className="pt-2">
                                        <Link to="/" className="flex items-center justify-center gap-2 text-[11px] font-black text-slate-400 hover:text-slate-600 transition-colors uppercase tracking-widest">
                                            <ArrowLeft className="w-3 h-3" />
                                            Abort Access Attempt
                                        </Link>
                                    </div>
                                </motion.form>
                            )}
                        </AnimatePresence>
                    </CardContent>
                </Card>

                <p className="text-center mt-10 text-slate-400 font-bold uppercase tracking-[0.2em] text-[10px] opacity-60">
                    Proprietary Infrastructure &copy; {new Date().getFullYear()}
                </p>
            </motion.div>
        </div>
    );
}
