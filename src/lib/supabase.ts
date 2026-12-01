"use client";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Chave publicável (anon): feita para ficar no navegador. A proteção dos dados
// vem do RLS e das funções no banco, nunca de segredo no cliente.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

let client: SupabaseClient | null = null;

// Cria a conexão com o Supabase uma única vez e a reaproveita. Devolve nada quando as variáveis
// de ambiente não foram configuradas, e o app segue sem login.
export function supabase(): SupabaseClient | null {
  if (!url || !anonKey) return null;
  if (!client) {
    client = createClient(url, anonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    });
  }
  return client;
}

// Monta o endereço público da foto de perfil. A versão no fim do endereço força o navegador a
// buscar a foto nova depois que o atleta a troca.
export function avatarUrl(path: string | null | undefined, version?: string) {
  const sb = supabase();
  if (!sb || !path) return null;
  const { data } = sb.storage.from("avatars").getPublicUrl(path);
  return version ? `${data.publicUrl}?v=${encodeURIComponent(version)}` : data.publicUrl;
}

// Tradução das mensagens de erro do Supabase e das funções do banco para frases que o atleta entende.
const ERRORS: Record<string, string> = {
  "Invalid login credentials": "Email ou senha incorretos.",
  "Email not confirmed": "Confirme seu email antes de entrar. O link chegou na sua caixa de entrada.",
  "User already registered": "Já existe uma conta com esse email. Entre com sua senha.",
  ADULT_CONFIRMATION_REQUIRED: "O Atleta10 é só para maiores de 18 anos.",
  GROUP_NOT_FOUND: "Nenhum grupo com esse código.",
  GROUP_FULL: "Esse grupo já tem 50 pessoas.",
  GROUP_LIMIT: "Você já criou 10 grupos.",
  COLLECTIBLE_NOT_FOUND: "Colecionável não encontrado.",
  NOT_ENOUGH_COINS: "Moedas insuficientes para essa compra.",
  ALREADY_OWNED: "Você já tem esse colecionável.",
  NOT_OWNED: "Você ainda não tem esse colecionável.",
  PACK_EMPTY: "Todos os itens dessa coleção já são seus.",
};

// Escolhe a frase em português para um erro. Primeiro procura uma das mensagens conhecidas e,
// se não achar, cai numa frase genérica, sem mostrar detalhes técnicos ao atleta.
export function friendlyError(message: string | undefined) {
  if (!message) return "Algo deu errado. Tente de novo.";
  const key = Object.keys(ERRORS).find(k => message.includes(k));
  if (key) return ERRORS[key];
  if (/password/i.test(message)) return "A senha precisa ter pelo menos 6 caracteres.";
  if (/rate limit/i.test(message)) return "Muitas tentativas seguidas. Espere um pouco e tente de novo.";
  if (/Database error saving new user/i.test(message)) return "Não foi possível criar a conta. Confira se você confirmou ter 18 anos ou mais.";
  return "Algo deu errado. Tente de novo.";
}
