import { supabase } from "./supabase";
import type {
  Child,
  Content,
  Progress,
  ProgressStatus,
  ClassRow,
  Role,
} from "./types";

export async function getParent(id: string) {
  const { data, error } = await supabase
    .from("parents")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data as ParentRow | null;
}

export interface ParentRow {
  id: string;
  email: string;
  display_name: string;
  role: Role;
  created_at: string;
}

export async function ensureParent(
  id: string,
  email: string,
  displayName: string,
  role: Role = "parent",
) {
  const existing = await getParent(id);
  if (existing) return existing;
  const { data, error } = await supabase
    .from("parents")
    .insert({ id, email, display_name: displayName, role })
    .select()
    .single();
  if (error) throw error;
  return data as ParentRow;
}

export async function updateParentRole(id: string, role: Role) {
  const { error } = await supabase
    .from("parents")
    .update({ role })
    .eq("id", id);
  if (error) throw error;
}

export async function getExitPinHash(childId: string) {
  const { data, error } = await supabase
    .from("children")
    .select("exit_pin_hash")
    .eq("id", childId)
    .maybeSingle();
  if (error) {
    // A missing column or a blocked read must never lock the family inside
    // child mode: treat it as "no PIN set" and let the exit screen through.
    console.warn("exit pin lookup failed", error.message);
    return null;
  }
  return (
    (data as { exit_pin_hash: string | null } | null)?.exit_pin_hash ?? null
  );
}

export async function setExitPinHash(childId: string, hash: string) {
  const { error } = await supabase
    .from("children")
    .update({ exit_pin_hash: hash })
    .eq("id", childId);
  if (error) throw error;
}

export async function clearExitPinHash(childId: string) {
  return setExitPinHash(childId, null as unknown as string);
}

export async function getChildById(childId: string) {
  const { data, error } = await supabase
    .from("children")
    .select("*")
    .eq("id", childId)
    .maybeSingle();
  if (error) throw error;
  return (data as Child | null) ?? null;
}

export async function getChildMode(childId: string) {
  const { data, error } = await supabase
    .from("children")
    .select("child_mode")
    .eq("id", childId)
    .maybeSingle();
  if (error) throw error;
  return (data as { child_mode: boolean } | null)?.child_mode ?? false;
}

export async function setChildMode(childId: string, value: boolean) {
  const { error } = await supabase
    .from("children")
    .update({ child_mode: value })
    .eq("id", childId);
  if (error) throw error;
}

export async function getChildInChildMode(parentId: string) {
  const { data, error } = await supabase
    .from("children")
    .select("id")
    .eq("parent_id", parentId)
    .eq("child_mode", true)
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return (data as { id: string } | null)?.id ?? null;
}

export async function listChildren(parentId: string) {
  const { data, error } = await supabase
    .from("children")
    .select("*")
    .eq("parent_id", parentId)
    .order("created_at");
  if (error) throw error;
  return (data ?? []) as Child[];
}

export async function addChild(
  parentId: string,
  name: string,
  birthYear: number,
  avatar: string | null,
) {
  const { data, error } = await supabase
    .from("children")
    .insert({
      parent_id: parentId,
      name,
      birth_year: birthYear,
      avatar,
      current_stage: 1,
    })
    .select()
    .single();
  if (error) throw error;
  return data as Child;
}

export async function updateChildAvatar(childId: string, avatarUrl: string) {
  const { error } = await supabase
    .from("children")
    .update({ avatar: avatarUrl })
    .eq("id", childId);
  if (error) throw error;
}

export async function listChildProgress(childId: string) {
  const { data, error } = await supabase
    .from("progress")
    .select("*")
    .eq("child_id", childId);
  if (error) throw error;
  return (data ?? []) as Progress[];
}

export async function listRecentProgress(childId: string, limit = 10) {
  const { data, error } = await supabase
    .from("progress")
    .select("correct, wrong, last_seen_at")
    .eq("child_id", childId)
    .order("last_seen_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as {
    correct: number;
    wrong: number;
    last_seen_at: string;
  }[];
}

export interface ProgressSave {
  child_id: string;
  content_id: string;
  status: ProgressStatus;
  stars: number;
  attempts: number;
  correct: number;
  wrong: number;
  seconds?: number;
}

export async function upsertProgress(save: ProgressSave) {
  const payload = {
    child_id: save.child_id,
    content_id: save.content_id,
    status: save.status,
    stars: save.stars,
    attempts: save.attempts,
    correct: save.correct,
    wrong: save.wrong,
    last_seen_at: new Date().toISOString(),
  };
  const withTime =
    save.seconds === undefined ? payload : { ...payload, seconds: save.seconds };
  let { data, error } = await supabase
    .from("progress")
    .upsert(withTime, { onConflict: "child_id,content_id" })
    .select()
    .single();
  // Recording time must never cost the child a lesson: if the seconds column
  // is not there for any reason, save the lesson without it.
  if (error && save.seconds !== undefined) {
    const retry = await supabase
      .from("progress")
      .upsert(payload, { onConflict: "child_id,content_id" })
      .select()
      .single();
    data = retry.data;
    error = retry.error;
  }
  if (error) throw error;
  return data as Progress;
}

export async function listContent(stage: number) {
  const { data, error } = await supabase
    .from("content")
    .select("*")
    .eq("stage", stage)
    .eq("is_active", true)
    .order("sort_order");
  if (error) throw error;
  return (data ?? []) as Content[];
}

export async function listAllContent() {
  const { data, error } = await supabase
    .from("content")
    .select("*")
    .eq("is_active", true)
    .order("stage")
    .order("sort_order");
  if (error) throw error;
  return (data ?? []) as Content[];
}

export async function getContent(contentId: string) {
  const { data, error } = await supabase
    .from("content")
    .select("*")
    .eq("id", contentId)
    .maybeSingle();
  if (error) throw error;
  return (data as Content | null) ?? null;
}

export async function joinClass(pCode: string, pChild: string) {
  const { data, error } = await supabase.rpc("join_class", {
    p_code: pCode,
    p_child: pChild,
  });
  if (error) throw error;
  return data as boolean;
}

export async function listClassesForTeacher(teacherId: string) {
  const { data, error } = await supabase
    .from("classes")
    .select("*")
    .eq("teacher_id", teacherId)
    .order("created_at");
  if (error) throw error;
  return (data ?? []) as ClassRow[];
}

export async function createClass(teacherId: string, name: string) {
  const { data, error } = await supabase
    .from("classes")
    .insert({ teacher_id: teacherId, name })
    .select()
    .single();
  if (error) throw error;
  return data as ClassRow;
}

export async function listClassChildren(classId: string) {
  const { data, error } = await supabase
    .from("class_members")
    .select("child_id, joined_at, children:children(*)")
    .eq("class_id", classId);
  if (error) throw error;
  return (data ?? []) as unknown as {
    child_id: string;
    joined_at: string;
    children: Child;
  }[];
}

export async function sendLoginCode(email: string) {
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser: true,
      emailRedirectTo: window.location.origin + "/app",
    },
  });
  if (error) throw error;
}

export async function verifyLoginCode(email: string, token: string) {
  const { data, error } = await supabase.auth.verifyOtp({ email, token, type: "email" });
  if (error) throw error;
  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}
