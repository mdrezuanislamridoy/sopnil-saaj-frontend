import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { useAuthStore } from '../../store/authStore';
import { toast } from 'sonner';

export default function AuthCallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const setTokens = useAuthStore(state => state.setTokens);
  const fetchProfile = useAuthStore(state => state.fetchProfile);

  useEffect(() => {
    const accessToken = searchParams.get('accessToken');
    const refreshToken = searchParams.get('refreshToken');

    const handleCallback = async () => {
      if (accessToken) {
        // Store both tokens
        setTokens(accessToken, refreshToken || undefined);
        
        // If there is a refresh token, we might want to store it too in the future.
        // For now, authStore primarily uses the access token.
        
        try {
          // Fetch the user profile to complete the login state
          await fetchProfile();
          
          const user = useAuthStore.getState().user;
          toast.success('Logged in successfully with Google!');
          
          if (user?.role === 'ADMIN') {
            navigate('/admin');
          } else {
            navigate('/');
          }
        } catch (error) {
          console.error('Failed to complete Google login:', error);
          toast.error('Failed to login with Google');
          navigate('/login');
        }
      } else {
        toast.error('Authentication failed');
        navigate('/login');
      }
    };

    handleCallback();
  }, [searchParams, navigate, setTokens, fetchProfile]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
        <h2 className="text-xl font-semibold">Completing login...</h2>
        <p className="text-muted-foreground">Please wait a moment while we set up your session.</p>
      </div>
    </div>
  );
}
