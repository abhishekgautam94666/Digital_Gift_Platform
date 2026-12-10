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
    const authVersion = useRef(0)

    // Fetch current user and reuse an ongoing request
    const getCurrentUser = useCallback(async () => {
        if (currentUserRequest.current) {
            return currentUserRequest.current
        }

        const requestVersion = authVersion.current

        const request = api
            .get('/api/auth/me')
            .then(({ data }) => {
                const currentUser = data?.user

                if (!currentUser) {
                    throw new Error('User data not found')
                }

                if (
                    mounted.current &&
                    requestVersion === authVersion.current
                ) {
                    setUser({
                        ...currentUser,
                        id: currentUser._id || currentUser.id,
                    })
                }

                return currentUser
            })
            .catch(() => {
                if (
                    mounted.current &&
                    requestVersion === authVersion.current
                ) {
                    setUser(null)
                }

                return null
            })
            .finally(() => {
                if (currentUserRequest.current === request) {
                    currentUserRequest.current = null
                }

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

    // Logout user
    const logout = useCallback(async () => {
        authVersion.current += 1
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