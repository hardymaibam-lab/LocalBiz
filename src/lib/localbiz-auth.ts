import { useEffect, useState, useSyncExternalStore } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type LocalBizMember = {
  user: User;
  displayName: string;
  accountStatus: string;
  roles: Tables<"user_roles">["role"][];
};

let authUser: User | null = null;
const authListeners = new Set<() => void>();
let authInitialized = false;

export function setLocalBizUser(user: User | null) {
  authUser = user;
  authListeners.forEach((listener) => listener());
}

export function hasLocalBizRole(
  roles: readonly Tables<"user_roles">["role"][],
  required: Tables<"user_roles">["role"],
) {
  return roles.includes(required);
}

function subscribeLocalBizUser(listener: () => void) {
  authListeners.add(listener);
  return () => authListeners.delete(listener);
}

function getLocalBizUser() {
  return authUser;
}

export function useLocalBizMember() {
  const user = useSyncExternalStore(subscribeLocalBizUser, getLocalBizUser, () => null);
  const [member, setMember] = useState<LocalBizMember | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let current = true;
    if (!authInitialized) {
      authInitialized = true;
      supabase.auth.onAuthStateChange((_event, session) => {
        setLocalBizUser(session?.user ?? null);
      });
    }
    const loadUser = async () => {
      const { data, error } = await supabase.auth.getUser();
      if (!current) return;
      if (error || !data.user) {
        setLocalBizUser(null);
        setMember(null);
        setLoading(false);
        return;
      }
      setLocalBizUser(data.user);
      setLoading(false);
    };

    void loadUser();
    return () => {
      current = false;
    };
  }, []);

  useEffect(() => {
    let current = true;
    if (!user) {
      setMember(null);
      setLoading(false);
      return () => {
        current = false;
      };
    }

    setLoading(true);
    void Promise.all([
      supabase.from("profiles").select("display_name, account_status").eq("id", user.id).maybeSingle(),
      supabase.from("user_roles").select("role").eq("user_id", user.id),
    ]).then(([profileResult, roleResult]) => {
      if (!current) return;
      if (profileResult.error || roleResult.error) {
        setMember(null);
      } else {
        setMember({
          user,
          displayName: profileResult.data?.display_name || user.email || "LocalBiz member",
          accountStatus: profileResult.data?.account_status ?? "active",
          roles: (roleResult.data ?? []).map((row) => row.role),
        });
      }
      setLoading(false);
    }).catch(() => {
      if (!current) return;
      setMember(null);
      setLoading(false);
    });
    return () => {
      current = false;
    };
  }, [user]);

  return { member, loading };
}