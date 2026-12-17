import { ShareIcon } from "lucide-react";

/** No iPhone e no iPad, só a própria pessoa consegue instalar. */
export function IosInstallSteps() {
  return (
    <ol className="list-decimal space-y-1 pl-5">
      <li>
        Toque em Compartilhar{" "}
        <ShareIcon className="inline size-4 align-text-bottom" aria-hidden />.
        Se não aparecer, abra antes o menu •••.
      </li>
      <li>Escolha &quot;Adicionar à Tela de Início&quot;.</li>
      <li>Toque em Adicionar.</li>
    </ol>
  );
}
