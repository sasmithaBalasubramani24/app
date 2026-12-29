import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const USERS_STORAGE_KEY = '@mathlens/users';
const SESSION_STORAGE_KEY = '@mathlens/session';
const HASH_ITERATIONS = 1000;

const AuthContext = createContext(null);

/**
 * Generates a random hex salt using Math.random + timestamp entropy.
 */
function generateSalt(length = 16) {
  const chars = '0123456789abcdef';
  let salt = Date.now().toString(16);
  while (salt.length < length * 2) {
    salt += chars[Math.floor(Math.random() * chars.length)];
  }
  return salt.slice(0, length * 2);
}

/**
 * Pure-JS SHA-256 implementation for portable salted password hashing
 * without storing plaintext passwords.
 */
function sha256(ascii) {
  const rightRotate = (value, amount) =>
    (value >>> amount) | (value << (32 - amount));

  const mathPow = Math.pow;
  const maxWord = mathPow(2, 32);
  let result = '';

  const words = [];
  const asciiBitLength = ascii.length * 8;

  const hash = [];
  const k = [];
  let primeCounter = 0;

  const isComposite = {};
  for (let candidate = 2; primeCounter < 64; candidate++) {
    if (!isComposite[candidate]) {
      for (let i = 0; i < 313; i += candidate) {
        isComposite[i] = candidate;
      }
      hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
      k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
    }
  }

  ascii += '\x80';
  while ((ascii.length % 64) - 56) ascii += '\x00';
  for (let i = 0; i < ascii.length; i++) {
    const j = ascii.charCodeAt(i);
    if (j >> 8) return '';
    words[i >> 2] |= j << (((3 - i) % 4) * 8);
  }
  words[words.length] = (asciiBitLength / maxWord) | 0;
  words[words.length] = asciiBitLength;

  for (let j = 0; j < words.length; ) {
    const w = words.slice(j, (j += 16));
    const oldHash = hash.slice(0);

    for (let i = 0; i < 64; i++) {
      const w15 = w[i - 15];
      const w2 = w[i - 2];

      const a = hash[0];
      const e = hash[4];
      const temp1 =
        hash[7] +
        (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
        ((e & hash[5]) ^ (~e & hash[6])) +
        k[i] +
        (w[i] =
          i < 16
            ? w[i]
            : (w[i - 16] +
                (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                w[i - 7] +
                (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
              0);

      const temp2 =
        (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
        ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));

      hash[7] = hash[6];
      hash[6] = hash[5];
      hash[5] = hash[4];
      hash[4] = (hash[3] + temp1) | 0;
      hash[3] = hash[2];
      hash[2] = hash[1];
      hash[1] = hash[0];
      hash[0] = (temp1 + temp2) | 0;
    }

    for (let i = 0; i < 8; i++) {
      hash[i] = (hash[i] + oldHash[i]) | 0;
    }
  }

  for (let i = 0; i < 8; i++) {
    for (let j = 3; j + 1; j--) {
      const b = (hash[i] >> (j * 8)) & 255;
      result += (b < 16 ? '0' : '') + b.toString(16);
    }
  }
  return result;
}

/**
 * Stretches a password + salt over HASH_ITERATIONS rounds of SHA-256.
 */
function hashPassword(password, salt) {
  let digest = `${salt}:${password}`;
  for (let i = 0; i < HASH_ITERATIONS; i++) {
    digest = sha256(`${digest}:${salt}`);
  }
  return digest;
}

/**
 * Constant-time string comparison to reduce timing side-channels.
 */
function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function toPublicUser(record) {
  return {
    id: record.id,
    name: record.name,
    email: record.email,
    createdAt: record.createdAt,
  };
}

/**
 * AuthProvider manages local user registration, login, logout,
 * and AsyncStorage session persistence with salted password hashing.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function restoreSession() {
      try {
        const rawSession = await AsyncStorage.getItem(SESSION_STORAGE_KEY);
        if (rawSession && isMounted) {
          const parsed = JSON.parse(rawSession);
          if (parsed && parsed.email) {
            setUser(parsed);
          }
        }
      } catch {
        // Ignore corrupted session data and start signed out
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    restoreSession();
    return () => {
      isMounted = false;
    };
  }, []);

  const readUsers = useCallback(async () => {
    const raw = await AsyncStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  }, []);

  const register = useCallback(
    async ({ name, email, password }) => {
      const normalizedEmail = (email || '').trim().toLowerCase();
      const trimmedName = (name || '').trim();

      if (!trimmedName || !normalizedEmail || !password) {
        throw new Error('Name, email, and password are required.');
      }

      const users = await readUsers();
      const existing = users.find((u) => u.email === normalizedEmail);
      if (existing) {
        throw new Error('An account with this email already exists.');
      }

      const salt = generateSalt();
      const passwordHash = hashPassword(password, salt);

      const newUserRecord = {
        id: `usr_${Date.now()}`,
        name: trimmedName,
        email: normalizedEmail,
        salt,
        passwordHash,
        createdAt: new Date().toISOString(),
      };

      const nextUsers = [...users, newUserRecord];
      const publicUser = toPublicUser(newUserRecord);

      await AsyncStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(nextUsers));
      await AsyncStorage.setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify(publicUser)
      );

      setUser(publicUser);
      return publicUser;
    },
    [readUsers]
  );

  const login = useCallback(
    async ({ email, password }) => {
      const normalizedEmail = (email || '').trim().toLowerCase();
      if (!normalizedEmail || !password) {
        throw new Error('Email and password are required.');
      }

      const users = await readUsers();
      const record = users.find((u) => u.email === normalizedEmail);
      if (!record) {
        throw new Error('Invalid email or password.');
      }

      const candidateHash = hashPassword(password, record.salt);
      if (!safeEqual(candidateHash, record.passwordHash)) {
        throw new Error('Invalid email or password.');
      }

      const publicUser = toPublicUser(record);
      await AsyncStorage.setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify(publicUser)
      );

      setUser(publicUser);
      return publicUser;
    },
    [readUsers]
  );

  const logout = useCallback(async () => {
    await AsyncStorage.removeItem(SESSION_STORAGE_KEY);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      register,
      login,
      logout,
    }),
    [user, isLoading, register, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Hook to access AuthContext state and actions (user, isLoading, register, login, logout).
 */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return ctx;
}

export default AuthContext;
