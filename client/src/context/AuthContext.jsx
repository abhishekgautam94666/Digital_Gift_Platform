
// import { createContext, useContext, useEffect, useState } from 'react'
// import api from '../services/api'

// const AuthContext = createContext()

// export function AuthProvider({ children }) {
//     const [user, setUser] = useState(null)
//     const [loading, setLoading] = useState(true)

//     // Check login status when website loads
//     const getCurrentUser = async () => {
//         try {
//             const { data } = await api.get('/api/auth/me')
//             setUser({
//                 ...data.user,
//                 id: data.user._id,
//             })
//         } catch (error) {
//             setUser(null)
//         } finally {
//             setLoading(false)
//         }
//     }

//     useEffect(() => {
//         getCurrentUser()
//     }, [])

//     // Logout user
//     const logout = async () => {
//         try {
//             await api.post('/api/auth/logout')
//         } finally {
//             setUser(null)
//         }
//     }

//     return (
//         <AuthContext.Provider
//             value={{ user, setUser, loading, logout, getCurrentUser }}
//         >
//             {children}
//         </AuthContext.Provider>
//     )
// }

// export function useAuth() {
//     return useContext(AuthContext)
// }


import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState,
} from 'react'

import api from '../services/api'

const AuthContext = createContext()

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    const currentUserRequest = useRef(null)
    const mounted = useRef(true)

    // Fetch current user and reuse an already running request
    const getCurrentUser = useCallback(async () => {
        if (currentUserRequest.current) {
            return currentUserRequest.current
        }

        const request = api
            .get('/api/auth/me')
            .then(({ data }) => {
                const currentUser = data?.user

                if (!currentUser) {
                    throw new Error('User data not found')
                }

                if (mounted.current) {
                    setUser({
                        ...currentUser,
                        id: currentUser._id,
                    })
                }

                return currentUser
            })
            .catch(() => {
                if (mounted.current) {
                    setUser(null)
                }

                return null
            })
            .finally(() => {
                currentUserRequest.current = null

                if (mounted.current) {
                    setLoading(false)
                }
            })

        currentUserRequest.current = request

        return request
    }, [])

    useEffect(() => {
        mounted.current = true

        getCurrentUser()

        return () => {
            mounted.current = false
        }
    }, [getCurrentUser])

    // Logout immediately updates the UI
    const logout = useCallback(async () => {
        setUser(null)

        try {
            await api.post('/api/auth/logout')
        } catch (error) {
            console.error('Logout Error:', error)
            throw error
        }
    }, [])

    return (
        <AuthContext.Provider
            value={{
                user,
                setUser,
                loading,
                logout,
                getCurrentUser,
            }}
        >
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    return useContext(AuthContext)
}
