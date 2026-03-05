import React from 'react';
import { AlertTriangle, Clock, TrendingUp } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle, Badge, Button, Card, CardContent } from '../ui-minimal';
import { motion } from 'framer-motion';

export default function EscalatedQueriesAlert({ escalatedQueries, onViewAll }) {
    if (escalatedQueries.length === 0) return null;

    const criticalCount = escalatedQueries.filter(q => q.hoursOverdue > 48).length;
    const warningCount = escalatedQueries.filter(q => q.hoursOverdue <= 48).length;

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.98, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="mb-8"
        >
            <Alert variant="destructive" className="border-2 border-red-200 bg-white shadow-xl shadow-red-100/50 p-6 overflow-hidden">
                <div className="absolute top-0 right-0 p-1 bg-red-600">
                    <AlertTriangle className="w-4 h-4 text-white" />
                </div>

                <AlertTitle className="text-red-900 font-black text-xl flex items-center gap-3 mb-4">
                    <div className="p-2 bg-red-100 rounded-lg">
                        <AlertTriangle className="h-6 w-6 text-red-600" />
                    </div>
                    {escalatedQueries.length} High-Risk Escalations Detected
                </AlertTitle>

                <AlertDescription className="mt-4">
                    <div className="flex items-center gap-3 mb-6">
                        {criticalCount > 0 && (
                            <Badge className="bg-red-600 text-white px-3 py-1 ring-4 ring-red-50">
                                {criticalCount} Critical Failure (48h+)
                            </Badge>
                        )}
                        {warningCount > 0 && (
                            <Badge className="bg-amber-500 text-white px-3 py-1 ring-4 ring-amber-50">
                                {warningCount} Delayed Response
                            </Badge>
                        )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                        {escalatedQueries.slice(0, 3).map((query) => (
                            <Card key={query.id} className="border-red-100 bg-red-50/30 hover:bg-white transition-colors shadow-none hover:shadow-md">
                                <CardContent className="p-4">
                                    <div className="flex items-start justify-between mb-3">
                                        <span className="font-black text-[10px] text-red-600 uppercase tracking-widest bg-red-100 px-2 py-0.5 rounded">
                                            REQ-{query.id?.slice(-6).toUpperCase()}
                                        </span>
                                        <Badge className={query.hoursOverdue > 48 ? 'bg-red-100 text-red-700 border-red-200' : 'bg-amber-100 text-amber-700 border-amber-200'}>
                                            {query.status?.replace('_', ' ')}
                                        </Badge>
                                    </div>
                                    <p className="text-sm font-bold text-slate-800 mb-2 truncate leading-none">
                                        {query.issueType || 'Electrical Fault'}
                                    </p>
                                    <div className="flex items-center gap-1.5 text-[11px] text-red-600 font-black tracking-tight uppercase">
                                        <Clock className="w-3.5 h-3.5" />
                                        <span>{Math.floor(query.hoursOverdue)}h Overdue</span>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>

                    <div className="flex justify-end pt-4 border-t border-red-50">
                        <Button
                            onClick={onViewAll}
                            className="bg-red-600 hover:bg-red-700 text-white font-bold px-6 h-11 rounded-xl shadow-lg shadow-red-200"
                        >
                            <TrendingUp className="w-4 h-4 mr-2" />
                            Analyze All Escalations
                        </Button>
                    </div>
                </AlertDescription>
            </Alert>
        </motion.div>
    );
}
