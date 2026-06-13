import { createContext, useContext, useMemo, useReducer } from 'react'

const AuthContext = createContext(null)
const CURRENT_USER_KEY = 'novacart_user'
const USERS_KEY = 'novacart_users'

const initialState = {
  user: null,
}

function loadCurrentUser() {
  try {
    const storedUser = window.localStorage.getItem(CURRENT_USER_KEY)
    return {
      user: storedUser ? JSON.parse(storedUser) : null,
    }
  } catch {
    return initialState
  }
}

function loadUsers() {
  try {
    const storedUsers = window.localStorage.getItem(USERS_KEY)
    const users = storedUsers ? JSON.parse(storedUsers) : []
    return Array.isArray(users) ? users : []
  } catch {
    return []
  }
}

function saveUsers(users) {
  window.localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

function saveCurrentUser(user) {
  window.localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user))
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

  function register({ name, email, password }) {
    const normalizedEmail = email.trim().toLowerCase()
    const users = loadUsers()
    const existingUser = users.find((user) => user.email === normalizedEmail)

    if (existingUser) {
      return {
        success: false,
        message: 'This email is already registered.',
      }
    }

    const newUser = {
      id: Date.now(),
      name: name.trim(),
      email: normalizedEmail,
      password,
    }
    const publicUser = {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
    }

    saveUsers([...users, newUser])
    saveCurrentUser(publicUser)
    dispatch({ type: 'LOGIN', payload: publicUser })

    return {
      success: true,
      user: publicUser,
    }
  }

  function login({ email, password }) {
    const normalizedEmail = email.trim().toLowerCase()
    const users = loadUsers()
    const matchedUser = users.find(
      (user) => user.email === normalizedEmail && user.password === password,
    )

    if (!matchedUser) {
      return {
        success: false,
        message: 'Invalid email or password.',
      }
    }

    const publicUser = {
      id: matchedUser.id,
      name: matchedUser.name,
      email: matchedUser.email,
    }

    saveCurrentUser(publicUser)
    dispatch({ type: 'LOGIN', payload: publicUser })

    return {
      success: true,
      user: publicUser,
    }
  }

  function logout() {
    window.localStorage.removeItem(CURRENT_USER_KEY)
    dispatch({ type: 'LOGOUT' })
  }

  const value = useMemo(
    () => ({
      user: state.user,
      isAuthenticated: Boolean(state.user),
      register,
      login,
      logout,
    }),
    [state.user],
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
