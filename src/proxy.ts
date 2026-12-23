import { NextResponse, type NextRequest } from "next/server";

import { authRedirect, type SessionState } from "@/lib/auth-redirect";
import { API_INTERNAL_URL, API_URL } from "@/lib/env";

const SESSION_COOKIES = ["__Host-looma_session", "looma_session"];

/**
 * Antes de abrir uma página, confere na API se a pessoa entrou e a leva para o
 * lugar certo (ACE-29). É a primeira barreira: a API confere de novo em cada
 * pedido de dados, e a tela, quando a sessão acaba com ela aberta.
 */
export async function proxy(request: NextRequest) {
  // Com a API em outro endereço, o cookie não chega aqui: quem decide é a tela.
  if (!API_URL.startsWith("/")) return NextResponse.next();
  // Troca de tela dentro do sistema já passa pela proteção das telas.
  const destination = request.headers.get("sec-fetch-dest");
  if (destination && destination !== "document") return NextResponse.next();

  const state = await readSession(request);
  if (!state) return NextResponse.next();

  const { pathname, search } = request.nextUrl;
  const target = authRedirect(state, pathname, search);
  const response = target
    ? NextResponse.redirect(new URL(target, request.url))
    : NextResponse.next();
  // Voltar não pode mostrar a página de antes de entrar ou de sair.
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

/** `null` se a API não respondeu: a tela abre e mostra o erro dela. */
async function readSession(request: NextRequest): Promise<SessionState | null> {
  if (!SESSION_COOKIES.some((name) => request.cookies.has(name)))
    return "signed-out";
  try {
    const response = await fetch(`${API_INTERNAL_URL}/v1/me`, {
      headers: {
        cookie: request.headers.get("cookie") ?? "",
        "x-forwarded-for": request.headers.get("x-forwarded-for") ?? "",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (response.status === 401) return "signed-out";
    if (!response.ok) return null;
    const me: { membership: unknown } = await response.json();
    return me.membership ? "member" : "no-team";
  } catch {
    return null;
  }
}

export const config = {
  // Só páginas. Dados (/v1), arquivos e a tela sem conexão passam direto.
  matcher: ["/((?!v1(?:/|$)|_next/|offline$|.*\\..*).*)"],
};
