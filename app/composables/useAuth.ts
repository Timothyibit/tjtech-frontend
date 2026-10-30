import { useUserSession } from './useUserSession'

/**
 * useAuth alias to guarantee 100% backward compatibility
 * while delegating directly to useUserSession as the single source of truth.
 */
export const useAuth = () => {
  return useUserSession()
}