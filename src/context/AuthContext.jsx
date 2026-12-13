import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from 'react'
import { createPasswordRecord, verifyPassword } from '../utils/password.js'

const AuthContext = createContext(null)
const CURRENT_USER_KEY = 'novacart_user'
const USERS_KEY = 'novacart_users'

// Seeded demo admin account (password: admin123 — documented in README.md).
// Stored only as SHA-256(salt:password) so plain-text passwords are never persisted.
const DEMO_ADMIN_USER = {
  id: 'demo-admin-0001',
  name: 'NovaCart Admin',
  email: 'admin@novacart.demo',
  role: 'admin',
  passwordSalt: 'novacart-demo-admin-salt-v1',
  passwordHash:
    'a0f6f2d4dbbce3006df0045723ac3df52c613d6dfe00c13ce90595764bcdb6a8',
}

const initialState = {
  user: null,
}

function normalizeRole(role) {
  return role === 'admin' ? 'admin' : 'customer'
}

function toPublicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: normalizeRole(user.role),
  }
}

function isValidUser(user) {
  return Boolean(
    user &&
      typeof user === 'object' &&
      !Array.isArray(user) &&
      typeof user.name === 'string' &&
      typeof user.email === 'string',
  )
}

function loadCurrentUser() {
  try {
    const storedUser = window.localStorage.getItem(CURRENT_USER_KEY)
    const parsedUser = storedUser ? JSON.parse(storedUser) : null
    return {
      user: isValidUser(parsedUser) ? toPublicUser(parsedUser) : null,
    }
  } catch {
    return initialState
  }
}

function loadRawUsers() {
  try {
    const storedUsers = window.localStorage.getItem(USERS_KEY)
    const users = storedUsers ? JSON.parse(storedUsers) : []
    return Array.isArray(users) ? users : []
  } catch {
    return []
  }
}

function saveUsers(users) {
  try {
    window.localStorage.setItem(USERS_KEY, JSON.stringify(users))
    return true
  } catch {
    return false
  }
}

function saveCurrentUser(user) {
  try {
    window.localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user))
  } catch {
    // Session still works in memory if localStorage is unavailable.
  }
}

async function loadSeededUsers() {
  const storedUsers = loadRawUsers()
  let changed = false
  const normalizedUsers = []

  for (const user of storedUsers) {
    if (!user || typeof user !== 'object' || typeof user.email !== 'string') {
      changed = true
      continue
    }

    const role = normalizeRole(user.role)

    if (
      typeof user.password === 'string' &&
      (!user.passwordHash || !user.passwordSalt)
    ) {
      const { passwordSalt, passwordHash } = await createPasswordRecord(
        user.password,
      )
      const migratedUser = { ...user, role, passwordSalt, passwordHash }
      delete migratedUser.password
      normalizedUsers.push(migratedUser)
      changed = true
      continue
    }

    if ('password' in user || user.role !== role) {
      const cleanedUser = { ...user, role }
      delete cleanedUser.password
      normalizedUsers.push(cleanedUser)
      changed = true
      continue
    }

    normalizedUsers.push(user)
  }

  const hasDemoAdmin = normalizedUsers.some(
    (user) => user.email === DEMO_ADMIN_USER.email,
  )

  if (!hasDemoAdmin) {
    normalizedUsers.unshift(DEMO_ADMIN_USER)
    changed = true
  }

  if (changed) {
    saveUsers(normalizedUsers)
  }

  return normalizedUsers
}

function authReducer(state, action) {
  switch (action.type) {
    case 'LOGIN':
      return {
        ...state,
        user: action.payload,
      }

    case 'LOGOUT':
      return initialState

    default:
      return state
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState, loadCurrentUser)

  useEffect(() => {
    loadSeededUsers().catch(() => {
      // Ignore storage/crypto errors on background seed; login/register surface them.
    })
  }, [])

  const register = useCallback(async ({ name, email, password }) => {
    const normalizedEmail = email.trim().toLowerCase()

    try {
      const users = await loadSeededUsers()
      const existingUser = users.find((user) => user.email === normalizedEmail)

      if (existingUser) {
        return {
          success: false,
          message: 'This email is already registered.',
        }
      }

      const { passwordSalt, passwordHash } = await createPasswordRecord(password)
      const newUser = {
        id: crypto.randomUUID(),
        name: name.trim(),
        email: normalizedEmail,
        role: 'customer',
        passwordSalt,
        passwordHash,
      }
      const publicUser = toPublicUser(newUser)

      if (!saveUsers([...users, newUser])) {
        return {
          success: false,
          message: 'Could not save account to browser storage.',
        }
      }

      saveCurrentUser(publicUser)
      dispatch({ type: 'LOGIN', payload: publicUser })

      return {
        success: true,
        user: publicUser,
      }
    } catch {
      return {
        success: false,
        message: 'Could not securely process your password in this browser.',
      }
    }
  }, [])

  const login = useCallback(async ({ email, password }) => {
    const normalizedEmail = email.trim().toLowerCase()

    try {
      const users = await loadSeededUsers()
      const matchedUser = users.find((user) => user.email === normalizedEmail)

      if (!matchedUser) {
        return {
          success: false,
          message: 'Invalid email or password.',
        }
      }

      const isPasswordValid = await verifyPassword(
        password,
        matchedUser.passwordSalt,
        matchedUser.passwordHash,
      )

      if (!isPasswordValid) {
        return {
          success: false,
          message: 'Invalid email or password.',
        }
      }

      const publicUser = toPublicUser(matchedUser)

      saveCurrentUser(publicUser)
      dispatch({ type: 'LOGIN', payload: publicUser })

      return {
        success: true,
        user: publicUser,
      }
    } catch {
      return {
        success: false,
        message: 'Could not verify credentials in this browser.',
      }
    }
  }, [])

  const logout = useCallback(() => {
    try {
      window.localStorage.removeItem(CURRENT_USER_KEY)
    } catch {
      // Still clear in-memory auth state if localStorage is unavailable.
    }
    dispatch({ type: 'LOGOUT' })
  }, [])

  const value = useMemo(
    () => ({
      user: state.user,
      isAuthenticated: Boolean(state.user),
      isAdmin: state.user?.role === 'admin',
      register,
      login,
      logout,
    }),
    [state.user, register, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return context
}
