export default defineNuxtRouteMiddleware((to, from) => {
    // Securely check for the token cookie we create during login
    const token = useCookie('auth_token')
  
    // If no token exists, bounce the user to the login page
    if (!token.value) {
      return navigateTo('/login')
    }
  })