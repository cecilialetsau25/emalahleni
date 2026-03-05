import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';
import { useAuth } from '../../context/AuthContext';
import { Zap, ArrowLeft, Shield, Loader2, Mail, Lock } from 'lucide-react';
import { Button, Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui-minimal';
import { motion } from 'framer-motion';

export default function AdminPortal() {
    const { currentUser, userRole, login } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [authLoading, setAuthLoading] = useState(false);

    useEffect(() => {
        if (currentUser) {
            if (userRole === 'Admin' || userRole === 'Super Admin') {
                navigate(createPageUrl('AdminDashboard'));
            } else {
                setLoading(false);
            }
        } else {
            setLoading(false);
        }
    }, [currentUser, userRole, navigate]);

    const handleLogin = async (e) => {
        e.preventDefault();
        if (!email || !password) return;

        setError('');
        setAuthLoading(true);
        try {
            await login(email, password);
            // AuthContext will update userRole and the useEffect will redirect
        } catch (err) {
            setError('Invalid admin credentials. Please search your records or contact IT support.');
            console.error(err);
        } finally {
            setAuthLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 via-slate-50 to-slate-200">
                <Loader2 className="w-8 h-8 animate-spin text-slate-600" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-100 via-slate-50 to-slate-200 flex flex-col">
            {/* Header */}
            <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex items-center justify-between">
                        <Link to={createPageUrl('Home')} className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center">
                                <Zap className="w-5 h-5 text-white" />
                            </div>
                            <span className="font-semibold text-slate-800">eMalahleni Electrical</span>
                        </Link>
                        <Link to={createPageUrl('Home')}>
                            <Button variant="ghost" size="sm">
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back
                            </Button>
                        </Link>
                    </div>
                </div>
            </header>

            {/* Login */}
            <div className="flex-1 flex items-center justify-center p-4">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="w-full max-w-md"
                >
                    <Card className="border-0 shadow-2xl shadow-slate-300/50">
                        <div className="h-2 bg-gradient-to-r from-slate-700 to-slate-800 rounded-t-lg" />
                        <CardHeader className="text-center pb-2">
                            <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
                                <Shield className="w-8 h-8 text-slate-700" />
                            </div>
                            <CardTitle className="text-2xl font-bold text-slate-800">Admin Portal</CardTitle>
                            <CardDescription className="text-slate-500 font-medium pt-1">
                                Authorized Municipal Personnel Only
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="pt-6">
                            <form onSubmit={handleLogin} className="space-y-4">
                                {error && (
                                    <div className="p-3 bg-red-50 text-red-600 text-xs rounded-lg border border-red-100 font-medium mb-2">
                                        {error}
                                    </div>
                                )}

                                <div className="space-y-2">
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
                                        <input
                                            type="email"
                                            required
                                            placeholder="Admin Email"
                                            className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-200 focus:border-slate-800 outline-none transition-all placeholder:text-slate-400 text-sm"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <div className="relative">
                                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
                                        <input
                                            type="password"
                                            required
                                            placeholder="Access Token"
                                            className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-200 focus:border-slate-800 outline-none transition-all placeholder:text-slate-400 text-sm"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                        />
                                    </div>
                                </div>

                                <Button
                                    type="submit"
                                    disabled={authLoading}
                                    className="w-full h-12 bg-gradient-to-r from-slate-700 to-slate-800 hover:from-slate-800 hover:to-slate-900 text-lg font-medium shadow-lg shadow-slate-200"
                                >
                                    {authLoading ? (
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                    ) : (
                                        'Secure Login'
                                    )}
                                </Button>
                            </form>

                            <div className="mt-8 pt-6 border-t border-slate-100">
                                <p className="text-center text-[10px] text-slate-400 uppercase tracking-widest font-bold">
                                    eMalahleni Local Municipality
                                </p>
                                <p className="text-center text-[11px] text-slate-500 mt-2 font-medium">
                                    Unauthorized access attempts are monitored and reported.
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>
            </div>
        </div>
    );
}
