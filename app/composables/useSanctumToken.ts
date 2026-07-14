export const useSanctumToken = () => {
    const getToken = () => {
      if (import.meta.client) { 
        const value = `; ${document.cookie}`;
        const parts = value.split(`; XSRF-TOKEN=`);
        
        if (parts.length === 2) {
          return decodeURIComponent(parts.pop()?.split(';').shift() || '');
        }
      }
      return '';
    }
  
    return {
      getToken,
      headerName: 'X-XSRF-TOKEN'
    }
  }