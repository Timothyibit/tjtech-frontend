export const useAuth = () => {
  const config = useRuntimeConfig()
  const token = useCookie('auth_token', { 
    maxAge: 60 * 60 * 24 * 7,
    sameSite: 'lax',
    secure: true
  })
  
  // Must match the key in useUserSession!
  const user = useState<Record<string, any> | null>('auth_user', () => null)

  const login = async (credentials: object) => {
    const response: any = await $fetch(`${config.public.apiBaseUrl}/login`, {
      method: 'POST',
      body: credentials,
      headers: { Accept: 'application/json' }
    })
    
    token.value = response.token || response.access_token
    user.value = response.user
    return response.user
  }

  const register = async (credentials: object) => {
    const response: any = await $fetch(`${config.public.apiBaseUrl}/register`, {
      method: 'POST',
      body: credentials,
      headers: { Accept: 'application/json' }
    })
    
    token.value = response.token || response.access_token
    user.value = response.user
    return response.user
  }

  return { login, register, token, user }
}