import * as Device from "expo-device";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  createOrGetUser,
  isLongaApiConfigured,
  type UserResponse,
} from "@/lib/longa-api";
import { getIdentifierForVendor } from "@/lib/device-id";

type UserContextValue = {
  user: UserResponse | null;
  identifierForVendor: string | null;
  isLoading: boolean;
  error: string | null;
  refreshUser: () => Promise<void>;
};

const UserContext = createContext<UserContextValue>({
  user: null,
  identifierForVendor: null,
  isLoading: true,
  error: null,
  refreshUser: async () => {},
});

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserResponse | null>(null);
  const [identifierForVendor, setIdentifierForVendor] =
    useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const ensureUser = useCallback(async () => {
    if (!isLongaApiConfigured()) {
      setUser(null);
      setIdentifierForVendor(null);
      setIsLoading(false);
      return;
    }

    try {
      setError(null);
      const id = await getIdentifierForVendor();
      setIdentifierForVendor(id);

      const deviceModel = Device.modelName ?? undefined;
      const deviceMake = Device.manufacturer ?? undefined;

      const created = await createOrGetUser({
        identifierForVendor: id,
        deviceModel,
        deviceMake,
      });
      setUser(created);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to create user");
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    ensureUser();
  }, [ensureUser]);

  return (
    <UserContext.Provider
      value={{
        user,
        identifierForVendor,
        isLoading,
        error,
        refreshUser: ensureUser,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser(): UserContextValue {
  return useContext(UserContext);
}
