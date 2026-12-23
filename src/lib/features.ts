/**
 * O que já tem tela, mas ainda espera a API. Ao ligar um item, a tela dele
 * volta a aparecer.
 */
export const FEATURES = {
  /** Entrar com o Google (ACE-14). */
  googleLogin: false,
  /** Código por e-mail para quem esqueceu a senha. */
  passwordRecovery: false,
} as const satisfies Record<string, boolean>;
