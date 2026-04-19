import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase, supabaseRaw } from '../lib/supabase';
import { Profile, Database } from '../types/database';

type AppRole = 'customer' | 'executor' | 'designer';
type ProfileInsert = Database['public']['Tables']['profiles']['Insert'];

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  unreadCount: number;
  refreshUnread: () => void;
  quickRegister: (
    email: string,
    fullName: string,
    userType: AppRole,
    city: string,
    phone: string,
    password: string
  ) => Promise<void>;
  signUp: (
    email: string,
    password: string,
    fullName: string,
    userType: 'customer' | 'executor',
    city?: string,
    phone?: string
  ) => Promise<void>;
  signIn: (identifier: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<Profile>) => Promise<void>;
  switchRole: (role: AppRole) => Promise<void>;
  getAvailableRoles: () => AppRole[];
  hasRole: (role: AppRole) => boolean;
  setPassword: (password: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  const getAvailableRolesFromProfile = (profileData: Profile | null): AppRole[] => {
    if (!profileData) return [];

    const rawAvailableRoles = (profileData as any).available_roles as AppRole[] | null | undefined;
    if (Array.isArray(rawAvailableRoles) && rawAvailableRoles.length > 0) {
      return rawAvailableRoles;
    }

    if (profileData.user_type === 'both') {
      return ['customer', 'executor'];
    }

    if (
      profileData.user_type === 'customer' ||
      profileData.user_type === 'executor' ||
      profileData.user_type === 'designer'
    ) {
      return [profileData.user_type];
    }

    return [];
  };


  const loadUnread = useCallback(async (userId: string) => {
    const { data: convs } = await supabase
      .from('conversations')
      .select('id')
      .or(`participant_1_id.eq.${userId},participant_2_id.eq.${userId}`);
    if (!convs || convs.length === 0) { setUnreadCount(0); return; }
    const ids = (convs as { id: string }[]).map((c) => c.id);
    const { count } = await supabase
      .from('messages')
      .select('*', { count: 'exact', head: true })
      .in('conversation_id', ids)
      .eq('is_read', false)
      .neq('sender_id', userId);
    setUnreadCount(count ?? 0);
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        loadProfile(session.user.id);
        loadUnread(session.user.id);
      } else {
        setLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        loadProfile(session.user.id);
        loadUnread(session.user.id);
      } else {
        setProfile(null);
        setUnreadCount(0);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel('auth_ctx_unread')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, () => {
        loadUnread(user.id);
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user, loadUnread]);

  const loadProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (error) throw error;
      setProfile(data);
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const quickRegister = async (
    email: string,
    fullName: string,
    userType: 'customer' | 'executor' | 'designer',
    city: string,
    phone: string,
    password: string,
  ) => {
    const normalizedPhone = phone.replace(/\s+/g, '').replace(/[^\d+]/g, '');
    const tempPassword = password;

    let earlyAccess = false;
    if (userType === 'executor') {
      const { count } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('user_type', 'executor')
        .eq('early_access', true);
      earlyAccess = (count ?? 0) < 10;
    }

    const cleanEmail = email.trim().toLowerCase();

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: cleanEmail,
      password: tempPassword,
      options: { data: { full_name: fullName } },
    });

    if (authError) throw authError;
    if (!authData.user) throw new Error('Не вдалося створити акаунт');

    const userId = authData.user.id;

    let activeSession = authData.session;

    if (!activeSession) {
      const { data: signInResult, error: signInError } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: tempPassword,
      });
      if (signInError) throw signInError;
      activeSession = signInResult.session;
    }

    if (!activeSession) throw new Error('Не вдалося встановити сесію. Можливо потрібно підтвердити email.');

    const initialAvailableRoles: AppRole[] =
      userType === 'designer' ? ['designer'] : [userType];

    const initialActiveRole: AppRole =
      initialAvailableRoles.includes(userType) ? userType : initialAvailableRoles[0];

      const profilePayload: ProfileInsert = {
      id: userId,
      email: cleanEmail,
      full_name: fullName,
      user_type: userType,
      active_role: initialActiveRole,
      available_roles: initialAvailableRoles,
      city: city || null,
      phone: normalizedPhone || null,
      phone_login: normalizedPhone || null,
      early_access: earlyAccess,
      has_set_password: true,
    };

    const { error: profileError } = await supabase
      .from('profiles')
      .upsert(profilePayload as any, { onConflict: 'id' });
    if (profileError) throw profileError;

    await loadProfile(userId);
  };

  const signUp = async (
    email: string,
    password: string,
    fullName: string,
    userType: 'customer' | 'executor',
    city?: string,
    phone?: string,
  ) => {
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (authError) throw authError;

    if (!authData.user) throw new Error('Не вдалося створити користувача');

    const userId = authData.user.id;

    let earlyAccess = false;
    if (userType === 'executor') {
      const { count } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('user_type', 'executor')
        .eq('early_access', true);
      earlyAccess = (count ?? 0) < 10;
    }

    const profilePayload: ProfileInsert = {
      id: userId,
      email,
      full_name: fullName,
      user_type: userType,
      active_role: userType,
      available_roles: [userType],
      city: city || null,
      phone: phone || null,
      early_access: earlyAccess,
    };

    if (authData.session) {
      const { error: profileError } = await supabase
        .from('profiles')
        .upsert(profilePayload as any, { onConflict: 'id' });
      if (profileError) throw profileError;
      await loadProfile(userId);
    } else {
      const { error: signInError, data: signInData } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (signInError) throw signInError;
      if (signInData.session) {
        const { error: profileError } = await supabase
          .from('profiles')
          .upsert(profilePayload as any, { onConflict: 'id' });
        if (profileError) throw profileError;
        await loadProfile(userId);
      }
    }
  };

  const signIn = async (identifier: string, password: string) => {
    const trimmed = identifier.trim();
    let email = trimmed;

    if (!trimmed.includes('@')) {
      const normalized = trimmed.replace(/\s+/g, '').replace(/[^\d+]/g, '');
      const { data: profileData } = await supabase
  .from('profiles')
  .select('email')
  .eq('phone_login', normalized)
  .maybeSingle();

const profileEmail = (profileData as { email?: string } | null)?.email;

if (profileEmail) {
  email = profileEmail;
} else {
  throw new Error('Акаунт з таким номером не знайдено');
}
    }

    const { error } = await supabase.auth.signInWithPassword({ email: email.toLowerCase(), password });
    if (error) throw error;
  };

  const setPassword = async (password: string) => {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw error;
  
    if (user) {
      await supabaseRaw
        .from('profiles')
        .update({ has_set_password: true })
        .eq('id', user.id);
    
      await loadProfile(user.id);
    }
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  const updateProfile = async (updates: Partial<Profile>) => {
    if (!user) throw new Error('No user logged in');
  
    const { error } = await supabaseRaw
  .from('profiles')
  .update(updates)
  .eq('id', user.id);
  
    if (error) throw error;
  
    await loadProfile(user.id);
  };

  const switchRole = async (role: AppRole) => {
    if (!user || !profile) return;
  
    const availableRoles = getAvailableRolesFromProfile(profile);
    if (!availableRoles.includes(role)) {
      throw new Error('Ця роль ще не підключена для вашого профілю');
    }
  
    let newUserType: Profile['user_type'];
  
    if (profile.user_type === 'admin') {
      newUserType = 'admin';
    } else if (
      availableRoles.includes('customer') &&
      availableRoles.includes('executor') &&
      !availableRoles.includes('designer')
    ) {
      newUserType = 'both';
    } else if (role === 'customer' || role === 'executor' || role === 'designer') {
      newUserType = role;
    } else {
      newUserType = profile.user_type;
    }
  
    const { error } = await supabaseRaw
      .from('profiles')
      .update({
        active_role: role,
        user_type: newUserType,
        available_roles: availableRoles,
      })
      .eq('id', user.id);
  
    if (error) throw error;
  
    await loadProfile(user.id);
  };

  const getAvailableRoles = (): AppRole[] => {
    return getAvailableRolesFromProfile(profile);
  };

  const hasRole = (role: AppRole): boolean => {
    return getAvailableRoles().includes(role);
  };

  return (
    <AuthContext.Provider
    value={{
      user,
      profile,
      loading,
      unreadCount,
      refreshUnread: () => user && loadUnread(user.id),
      quickRegister,
      signUp,
      signIn,
      signOut,
      updateProfile,
      switchRole,
      getAvailableRoles,
      hasRole,
      setPassword,
    }}
  >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
