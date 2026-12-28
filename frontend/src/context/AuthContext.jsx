import { createContext, useContext, useEffect, useState } from 'react'
import api, { TOKEN_KEY, USER_KEY } from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(USER_KEY)
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY)
    if (!token) return

    api
      .get('/auth/me')
      .then((res) => {
        setUser(res.data)
        localStorage.setItem(USER_KEY, JSON.stringify(res.data))
      })
      .catch(() => {
        // Jika token sudah expired/invalid, interceptor 401 akan bersihkan storage
      })
  }, [])

  const saveSession = ({ token, user: profile }) => {
    localStorage.setItem(TOKEN_KEY, token)
    localStorage.setItem(USER_KEY, JSON.stringify(profile))
    setUser(profile)
  }

  const login = async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password })
      saveSession(res.data)
      return { ok: true }
    } catch (err) {
      return {
        ok: false,
        message: err.response?.data?.message || 'Gagal login. Pastikan backend sedang berjalan.',
      }
    }
  }

  const register = async (payload) => {
    try {
      const res = await api.post('/auth/register', payload)
      saveSession(res.data)
      return { ok: true }
    } catch (err) {
      return {
        ok: false,
        message: err.response?.data?.message || 'Registrasi gagal.',
      }
    }
  }

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}