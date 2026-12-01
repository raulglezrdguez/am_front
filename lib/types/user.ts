export interface User {
  id: string;
  name: string;
  email: string;
  role: number;
  status: number;
  firebaseUid?: string | null;
  displayName?: string | null;
  photoURL?: string | null;
  provider?: string;
  emailVerified?: boolean;
  lastLogin?: string | null;
  createdAt: string;
  updatedAt: string;
}
