import React, { useState, useEffect, useRef } from 'react';
import { db } from '../../firebase/config';
import {
    collection,
    addDoc,
    query,
    orderBy,
    onSnapshot,
    serverTimestamp
} from 'firebase/firestore';
import { Send, X, User, MessageCircle, Clock } from 'lucide-react';
import { Button, Input, Badge } from '../ui-minimal';
import { format } from 'date-fns';

export default function ChatDrawer({ isOpen, onClose, queryId, currentUser, otherPartyName }) {
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const scrollRef = useRef(null);

    // Fetch messages
    useEffect(() => {
        if (!isOpen || !queryId) return;

        const msgsRef = collection(db, 'queries', queryId, 'messages');
        const q = query(msgsRef, orderBy('createdAt', 'asc'));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const msgs = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            setMessages(msgs);
            setLoading(false);

            // Auto scroll to bottom
            setTimeout(() => {
                if (scrollRef.current) {
                    scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
                }
            }, 100);
        });

        return () => unsubscribe();
    }, [isOpen, queryId]);

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        try {
            const msgsRef = collection(db, 'queries', queryId, 'messages');
            await addDoc(msgsRef, {
                text: newMessage,
                senderId: currentUser.uid,
                senderName: currentUser.displayName || 'Anonymous',
                createdAt: serverTimestamp()
            });
            setNewMessage('');
        } catch (err) {
            console.error("Error sending message:", err);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex justify-end bg-black/40 backdrop-blur-sm animate-in fade-in duration-300">
            {/* Backdrop click to close */}
            <div className="absolute inset-0" onClick={onClose} />

            <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-500 ease-out">
                {/* Header */}
                <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center text-indigo-600">
                            <User className="w-5 h-5" />
                        </div>
                        <div>
                            <p className="text-sm font-black text-slate-800 leading-none mb-1">
                                {otherPartyName || 'Service Provider'}
                            </p>
                            <Badge className="bg-green-50 text-green-600 border-green-100 normal-case font-bold py-0 h-4">
                                Online
                            </Badge>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-slate-200 rounded-xl transition-colors text-slate-400 hover:text-slate-600"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Messages Area */}
                <div
                    ref={scrollRef}
                    className="flex-1 overflow-y-auto p-6 space-y-4 scroll-smooth"
                >
                    {loading ? (
                        <div className="flex items-center justify-center h-full text-slate-400 text-sm font-bold uppercase tracking-widest gap-2">
                            <Clock className="w-4 h-4 animate-spin" />
                            Establishing Connection...
                        </div>
                    ) : messages.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-center p-8">
                            <div className="w-16 h-16 rounded-3xl bg-slate-50 flex items-center justify-center mb-4 text-slate-300">
                                <MessageCircle className="w-8 h-8" />
                            </div>
                            <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">No messages yet</p>
                            <p className="text-xs text-slate-400 mt-2">Start a conversation regarding this service request.</p>
                        </div>
                    ) : (
                        messages.map((msg, idx) => {
                            const isMe = msg.senderId === currentUser.uid;
                            return (
                                <div
                                    key={msg.id}
                                    className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                                >
                                    <div
                                        className={`max-w-[85%] p-4 rounded-2xl text-sm font-medium shadow-sm ${isMe
                                                ? 'bg-indigo-600 text-white rounded-tr-none'
                                                : 'bg-slate-100 text-slate-700 rounded-tl-none border border-slate-200/50'
                                            }`}
                                    >
                                        {msg.text}
                                    </div>
                                    <span className="text-[9px] font-bold text-slate-400 uppercase mt-1 tracking-tighter">
                                        {msg.createdAt?.toDate ? format(msg.createdAt.toDate(), 'HH:mm') : 'Just now'}
                                    </span>
                                </div>
                            );
                        })
                    )}
                </div>

                {/* Input Area */}
                <div className="p-6 border-t border-slate-100 bg-white shadow-[0_-4px_20px_rgba(0,0,0,0.03)]">
                    <form onSubmit={handleSendMessage} className="flex gap-2">
                        <Input
                            placeholder="Type a message..."
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            className="bg-slate-50 border-none rounded-xl focus-visible:ring-indigo-500"
                        />
                        <Button
                            type="submit"
                            disabled={!newMessage.trim()}
                            className="bg-indigo-600 hover:bg-indigo-700 h-12 w-12 rounded-xl p-0 flex items-center justify-center shrink-0 shadow-lg shadow-indigo-200"
                        >
                            <Send className="w-5 h-5" />
                        </Button>
                    </form>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-4 text-center">
                        Secure end-to-end communication
                    </p>
                </div>
            </div>
        </div>
    );
}
