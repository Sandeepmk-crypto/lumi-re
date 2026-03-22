import { UserRole } from "@/backend";
import { useActor } from "@/hooks/useActor";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import {
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

interface AuthContextValue {
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLoading: boolean;
  login: () => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue>({
  isAuthenticated: false,
  isAdmin: false,
  isLoading: true,
  login: () => {},
  logout: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const { identity, login, clear, isInitializing } = useInternetIdentity();
  const { actor, isFetching } = useActor();
  const [isAdmin, setIsAdmin] = useState(false);
  const [roleChecked, setRoleChecked] = useState(false);

  const isAuthenticated = !!identity && !identity.getPrincipal().isAnonymous();

  useEffect(() => {
    if (!actor || isFetching) return;
    if (!isAuthenticated) {
      setIsAdmin(false);
      setRoleChecked(true);
      return;
    }
    actor
      .isCallerAdmin()
      .then((admin) => {
        setIsAdmin(admin);
        setRoleChecked(true);
      })
      .catch(() => {
        setIsAdmin(false);
        setRoleChecked(true);
      });
  }, [actor, isFetching, isAuthenticated]);

  const logout = useCallback(() => {
    setIsAdmin(false);
    setRoleChecked(false);
    clear();
  }, [clear]);

  const isLoading =
    isInitializing || isFetching || (isAuthenticated && !roleChecked);

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        isAdmin,
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
