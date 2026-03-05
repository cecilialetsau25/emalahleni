import React, { createContext, useContext, useEffect, useState } from 'react';
import {
    onAuthStateChanged,
    signOut as firebaseSignOut,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    updateProfile,
    signInWithPopup
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from '../firebase/config';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(null);
    const [userRole, setUserRole] = useState(null);
    const [loading, setLoading] = useState(true);

    // Login
    const login = (email, password) => signInWithEmailAndPassword(auth, email, password);

    // Signup
    const signup = async (email, password, displayName) => {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, { displayName });
        return userCredential.user;
    };

    // Google Login
    const loginWithGoogle = async () => signInWithPopup(auth, googleProvider);

    // Logout
    const logout = () => firebaseSignOut(auth);

    // Auth State Listener
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user) {
                const userDocRef = doc(db, 'users', user.uid);
                const userDoc = await getDoc(userDocRef);

                if (userDoc.exists()) {
                    setUserRole(userDoc.data().role);
                } else {
                    const defaultRole = 'Resident';
                    await setDoc(userDocRef, {
                        email: user.email,
                        role: defaultRole,
                        createdAt: new Date().toISOString()
                    });
                    setUserRole(defaultRole);
                }

                setCurrentUser(user);
            } else {
                setCurrentUser(null);
                setUserRole(null);
            }
            setLoading(false);
        });

        return unsubscribe;
    }, []);

    return (
        <AuthContext.Provider value={{ currentUser, userRole, loading, logout, login, signup, loginWithGoogle }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};