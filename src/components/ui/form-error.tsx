/** Erro do formulário inteiro, quando ele não é de um campo só. */
export function FormError({ children }: { children?: string | null }) {
  if (!children) return null;
  return (
    <p role="alert" className="text-[13px] text-red">
      {children}
    </p>
  );
}
