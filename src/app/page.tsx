import Image from "next/image";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
      <Image
        src="/img/logo-fundo-transparente.png"
        alt=""
        width={120}
        height={120}
        priority
      />
      <h1 className="text-[22px] font-semibold">Looma</h1>
      <p className="text-muted-foreground">
        Tarefas, pontos e tempo do time em um só lugar.
      </p>
    </main>
  );
}
