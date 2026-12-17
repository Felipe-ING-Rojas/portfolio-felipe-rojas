import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || '';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const FIELD_LIMITS = {
  name: 120,
  email: 254,
  subject: 200,
  message: 5000,
};

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false,
      },
    })
  : null;

/**
 * Validates and submits a contact message to the `contact_messages` table.
 *
 * Security note: `anon` users only have INSERT permission (no SELECT RLS policy),
 * so `.select()` must NEVER be chained after `.insert()`.
 *
 * @param {{ name?: string, email?: string, subject?: string, message?: string }} payload
 * @returns {Promise<{ success: boolean, error: string | null }>}
 */
export async function submitContactMessage({
  name = '',
  email = '',
  subject = '',
  message = '',
} = {}) {
  const cleanName = typeof name === 'string' ? name.trim() : '';
  const cleanEmail = typeof email === 'string' ? email.trim() : '';
  const cleanSubject = typeof subject === 'string' ? subject.trim() : '';
  const cleanMessage = typeof message === 'string' ? message.trim() : '';

  if (!cleanName) {
    return { success: false, error: 'Por favor, ingresa tu nombre.' };
  }
  if (cleanName.length > FIELD_LIMITS.name) {
    return {
      success: false,
      error: `El nombre no puede superar los ${FIELD_LIMITS.name} caracteres.`,
    };
  }

  if (!cleanEmail) {
    return { success: false, error: 'Por favor, ingresa tu correo electrónico.' };
  }
  if (cleanEmail.length > FIELD_LIMITS.email || !EMAIL_REGEX.test(cleanEmail)) {
    return {
      success: false,
      error: 'Por favor, ingresa un correo electrónico válido.',
    };
  }

  if (!cleanSubject) {
    return { success: false, error: 'Por favor, ingresa un asunto.' };
  }
  if (cleanSubject.length > FIELD_LIMITS.subject) {
    return {
      success: false,
      error: `El asunto no puede superar los ${FIELD_LIMITS.subject} caracteres.`,
    };
  }

  if (!cleanMessage) {
    return { success: false, error: 'Por favor, escribe un mensaje.' };
  }
  if (cleanMessage.length > FIELD_LIMITS.message) {
    return {
      success: false,
      error: `El mensaje no puede superar los ${FIELD_LIMITS.message} caracteres.`,
    };
  }

  if (!isSupabaseConfigured || !supabase) {
    return {
      success: false,
      error:
        'El formulario aún no está conectado a Supabase. Configura VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY.',
    };
  }

  try {
    // IMPORTANT: Do NOT chain `.select()` after `.insert()` because anon users
    // only have INSERT permission and no SELECT RLS policy.
    const { error } = await supabase.from('contact_messages').insert([
      {
        name: cleanName,
        email: cleanEmail,
        subject: cleanSubject,
        message: cleanMessage,
      },
    ]);

    if (error) {
      console.error('[supabaseClient] Error inserting contact message:', error.message);
      return {
        success: false,
        error:
          'No se pudo enviar tu mensaje en este momento. Por favor, inténtalo nuevamente más tarde.',
      };
    }

    return { success: true, error: null };
  } catch (err) {
    console.error('[supabaseClient] Unexpected error submitting contact message:', err);
    return {
      success: false,
      error:
        'Ocurrió un error de conexión al enviar tu mensaje. Verifica tu red e inténtalo de nuevo.',
    };
  }
}
