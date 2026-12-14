// Accès et invitations de Coach Sport (séparés de ceux de Coach Nutrition).
// Le compte Supabase est commun ; seuls les codes et les places sont propres à Coach Sport.
import { supabase } from './supabaseClient.js';

export const PENDING_INVITE_KEY = 'coach-sport:pending-invite';

export function rememberPendingInvite(code) {
  try { localStorage.setItem(PENDING_INVITE_KEY, String(code || '').trim().toUpperCase()); } catch { /* stockage bloqué */ }
}
export function pendingInvite() {
  try { return localStorage.getItem(PENDING_INVITE_KEY) || ''; } catch { return ''; }
}
export function forgetPendingInvite() {
  try { localStorage.removeItem(PENDING_INVITE_KEY); } catch { /* stockage bloqué */ }
}

export async function checkSportInvite(code) {
  const { data, error } = await supabase.rpc('check_sport_invite', { p_code: code });
  if (error) throw error;
  return data === true;
}

export async function redeemSportInvite(code) {
  const { data, error } = await supabase.rpc('redeem_sport_invite', { p_code: code });
  if (error) throw error;
  forgetPendingInvite();
  return data;
}

export async function getSportAccess() {
  const { data, error } = await supabase.rpc('get_sport_access');
  if (error) throw error;
  return data || { has_access: false, is_coach: false };
}

export async function createSportInvite(label) {
  const { data, error } = await supabase.rpc('coach_create_sport_invite', { p_label: label });
  if (error) throw error;
  return data;
}

export async function listSportInvites() {
  const { data, error } = await supabase.rpc('coach_sport_invites');
  if (error) throw error;
  return data || [];
}

export async function revokeSportInvite(inviteId) {
  const { error } = await supabase.rpc('coach_revoke_sport_invite', { p_invite_id: inviteId });
  if (error) throw error;
}
