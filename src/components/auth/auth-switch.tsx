import Link from "next/link";

interface AuthSwitchProps {
  question: string;
  href: string;
  label: string;
}

/** Linha de baixo que leva à outra tela de acesso. */
export function AuthSwitch({ question, href, label }: AuthSwitchProps) {
  return (
    <p className="mt-5 text-center text-sm text-ink-soft">
      {question}{" "}
      <Link
        href={href}
        className="rounded-sm font-medium text-ink underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-brand-light"
      >
        {label}
      </Link>
    </p>
  );
}
