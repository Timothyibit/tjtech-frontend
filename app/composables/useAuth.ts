export const useAuth = () => {
  const config = useRuntimeConfig()
  const token = useCookie('auth_token', { maxAge: 60 * 60 * 24 * 7 })
  const user = useState('user', () => null)

  const login = async (credentials: object) => {
    try {
      const response: any = await $fetch(`${config.public.apiBaseUrl}/login`, {
        method: 'POST',
        body: credentials,
        headers: {
          'Accept': 'application/json'
        }
      })
      
      token.value = response.token || response.access_token
      user.value = response.user
      return true
    } catch (error: any) {
      throw error
    }
  }

  const register = async (credentials: object) => {
    try {
      const response: any = await $fetch(`${config.public.apiBaseUrl}/register`, {
        method: 'POST',
        body: credentials,
        headers: {
          'Accept': 'application/json'
        }
      })
      
      token.value = response.token || response.access_token
      user.value = response.user
      return true
    } catch (error: any) {
      throw error
    }
  }

  return { login, register, token, user }
}