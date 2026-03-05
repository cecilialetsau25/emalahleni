import React from 'react';
import { Link } from 'react-router-dom';
import { Zap, User, Wrench, Shield, ArrowRight, Phone, MapPin, Clock, ChevronRight, Loader2 } from 'lucide-react';
import { Button, Card, CardContent } from '../components/ui-minimal';
import { motion } from 'framer-motion';
import { createPageUrl } from '../utils';
import { DEPARTMENTS } from '../constants/departments';
import { auth, db } from '../firebase/config';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';

export default function Home() {
    const [seeding, setSeeding] = React.useState(false);

    const seedAdmin = async () => {
        if (seeding) return;
        setSeeding(true);
        try {
            const userCredential = await createUserWithEmailAndPassword(auth, 'Admin@system.com', '123456');
            await setDoc(doc(db, 'users', userCredential.user.uid), {
                email: 'Admin@system.com',
                name: 'System Admin',
                role: 'Super Admin',
                createdAt: new Date().toISOString()
            });
            alert('System Admin Created Successfully! You can now log in.');
        } catch (error) {
            alert('Error seeding admin: ' + error.message);
        } finally {
            setSeeding(false);
        }
    };

    // ✅ PATHS NOW MATCH App.jsx EXACTLY
    const portals = [
        {
            title: 'Resident Portal',
            description: 'Log electrical queries and track your service requests',
            icon: User,
            path: '/portals/resident',
            color: 'from-blue-500 to-blue-600',
            bgColor: 'bg-blue-50',
            iconColor: 'text-blue-600'
        },
        {
            title: 'Service Provider Portal',
            description: 'View and manage assigned electrical service jobs',
            icon: Wrench,
            path: '/portals/provider',
            color: 'from-amber-500 to-orange-500',
            bgColor: 'bg-amber-50',
            iconColor: 'text-amber-600'
        },
        {
            title: 'Admin Portal',
            description: 'Manage queries, assign providers, and oversee operations',
            icon: Shield,
            path: '/portals/admin',
            color: 'from-slate-700 to-slate-800',
            bgColor: 'bg-slate-100',
            iconColor: 'text-slate-700'
        },
        {
            title: 'Super Admin Portal',
            description: 'System administration and user management',
            icon: Shield,
            path: '/portals/super-admin',
            color: 'from-purple-600 to-purple-700',
            bgColor: 'bg-purple-50',
            iconColor: 'text-purple-600'
        }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">

            {/* Header */}
            <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center shadow-lg shadow-blue-200">
                                <Zap className="w-7 h-7 text-white" />
                            </div>
                            <div>
                                <h1 className="text-xl font-bold text-slate-800">eMalahleni</h1>
                                <p className="text-xs text-slate-500">Electrical Services</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-6">
                            <button
                                onClick={seedAdmin}
                                disabled={seeding}
                                className="text-[10px] font-bold text-slate-300 hover:text-purple-600 transition-colors uppercase tracking-widest"
                            >
                                {seeding ? 'Initializing...' : 'Initialize System'}
                            </button>
                            <div className="hidden md:flex items-center gap-6 text-sm text-slate-600 border-l border-slate-100 pl-6">
                                <div className="flex items-center gap-2">
                                    <Phone className="w-4 h-4" />
                                    <span>013 690 6911</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Clock className="w-4 h-4" />
                                    <span>24/7 Emergency</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            {/* Hero */}
            <section className="relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-transparent" />
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="text-center max-w-3xl mx-auto"
                    >
                        <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
                            <Zap className="w-4 h-4" />
                            Municipal Electrical Services
                        </div>

                        <h2 className="text-4xl md:text-5xl font-bold text-slate-800 leading-tight mb-6">
                            Powering eMalahleni's
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-blue-800">
                                {" "}Community
                            </span>
                        </h2>

                        <p className="text-lg text-slate-600 mb-8 max-w-2xl mx-auto">
                            Report electrical faults, request new connections, and track service requests.
                        </p>

                        <div className="flex items-center justify-center gap-2 text-sm text-slate-500">
                            <MapPin className="w-4 h-4" />
                            <span>Serving all areas of eMalahleni Local Municipality</span>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Departments */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
                <div className="text-center mb-10">
                    <h2 className="text-2xl font-bold text-slate-800 mb-2">8 Municipal Departments</h2>
                    <p className="text-slate-500">Every complaint is routed to the right department and tracked to resolution</p>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {DEPARTMENTS.map((dept, i) => (
                        <motion.div key={dept.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
                            <Link to={createPageUrl('ResidentLogin')}>
                                <Card className="group hover:shadow-lg hover:-translate-y-1 transition-all duration-200 border-0 shadow-sm cursor-pointer h-full">
                                    <div className={`h-1 bg-gradient-to-r ${dept.color} rounded-t-lg`} />
                                    <CardContent className="p-5">
                                        <div className={`w-12 h-12 rounded-xl ${dept.bg} flex items-center justify-center mb-3 text-2xl group-hover:scale-110 transition-transform`}>
                                            {dept.icon}
                                        </div>
                                        <h3 className="font-semibold text-slate-800 text-sm leading-snug mb-1">{dept.label}</h3>
                                        <p className="text-xs text-slate-400">{dept.categories.length - 1} issue types</p>
                                        <div className={`flex items-center gap-1 text-xs font-medium mt-2 ${dept.textColor} opacity-0 group-hover:opacity-100 transition-opacity`}>
                                            Report Issue <ChevronRight className="w-3 h-3" />
                                        </div>
                                    </CardContent>
                                </Card>
                            </Link>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* Portal Cards */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {portals.map((portal, index) => (
                        <motion.div
                            key={portal.title}
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: index * 0.1 }}
                        >
                            <Card className="group relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 h-full">
                                <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${portal.color}`} />

                                <CardContent className="p-8">
                                    <div className={`w-14 h-14 rounded-2xl ${portal.bgColor} flex items-center justify-center mb-6`}>
                                        <portal.icon className={`w-7 h-7 ${portal.iconColor}`} />
                                    </div>

                                    <h3 className="text-xl font-semibold text-slate-800 mb-3">
                                        {portal.title}
                                    </h3>

                                    <p className="text-slate-600 mb-6">
                                        {portal.description}
                                    </p>

                                    {/* ✅ FIXED LINK */}
                                    <Link to={portal.path}>
                                        <Button className={`w-full text-white bg-gradient-to-r ${portal.color}`}>
                                            Access Portal
                                            <ArrowRight className="w-4 h-4 ml-2" />
                                        </Button>
                                    </Link>

                                </CardContent>
                            </Card>
                        </motion.div>
                    ))}
                </div>
            </section>

        </div>
    );
}