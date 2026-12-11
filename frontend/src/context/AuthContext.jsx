import { createContext, useContext, useEffect, useState } from 'react'

const AuthContext = createContext(null)

function decodeToken(token) {
  try {
    const payload = token.split('.')[1]
    const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
    return JSON.parse(decoded)
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('access_token'))
  const [user, setUser] = useState(() => {
    const t = localStorage.getItem('access_token')
    return t ? decodeToken(t) : null
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (token) {
      const decoded = decodeToken(token)
      if (!decoded || (decoded.exp && decoded.exp * 1000 < Date.now())) {
        localStorage.removeItem('access_token')
        setToken(null)
        setUser(null)
      } else {
        setUser(decoded)
      }
    }
  }, [token])

  const login = (accessToken) => {
    localStorage.setItem('access_token', accessToken)
    setToken(accessToken)
    setUser(decodeToken(accessToken))
  }

  const logout = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
  }

  const value = {
    token,
    user,
    loading,
    setLoading,
    isAuthenticated: !!token && !!user,
    isAdmin: user?.role === 'admin',
    login,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}