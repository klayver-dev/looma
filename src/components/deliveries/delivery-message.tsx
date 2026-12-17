import { CheckIcon } from "lucide-react";
import Image from "next/image";

import { ExternalLink } from "@/components/common/markdown";
import { PersonAvatar } from "@/components/common/person-avatar";
import { ProjectLogo } from "@/components/common/project-logo";
import { TypeChip } from "@/components/tasks/task-chips";
import type { Delivery } from "@/types/api";
import { formatTime } from "@/utils/dates";

interface DeliveryMessageProps {
  delivery: Delivery;
  onOpenTask: (number: number) => void;
}

/** Uma entrega, como uma mensagem do Looma em um canal (TEL-68 e TEL-69). */
export function DeliveryMessage({
  delivery: { task, project, type, points, finishedBy, finishedAt, ...rest },
  onOpenTask,
}: DeliveryMessageProps) {
  const urls = rest.pullRequestUrls;

  return (
    <article className="grid grid-cols-[42px_minmax(0,1fr)] gap-[13px] rounded-xl px-3 py-[11px] hover:bg-panel max-sm:px-0">
      <span className="grid size-[42px] place-items-center rounded-[11px] border border-[color-mix(in_srgb,var(--brand)_30%,var(--line))] bg-[color-mix(in_srgb,var(--brand)_15%,var(--panel))]">
        <Image
          src="/img/logo-fundo-transparente.png"
          alt=""
          width={29}
          height={29}
          className="h-auto w-[29px]"
        />
      </span>
      <div className="min-w-0 leading-normal">
        <header className="flex items-baseline gap-[9px]">
          <b className="font-semibold">Looma</b>
          <time
            dateTime={finishedAt}
            className="text-[13px] text-ink-soft tabular-nums"
          >
            {formatTime(finishedAt)}
          </time>
        </header>
        <p className="my-0.5 wrap-anywhere">
          <span
            aria-hidden
            className="mr-1 inline-grid size-[19px] place-items-center rounded-[5px] bg-[#2f9e5b] align-[-4px] text-white"
          >
            <CheckIcon strokeWidth={3} className="size-[15px]" />
          </span>
          <b className="font-semibold">{finishedBy.name}</b> finalizou:{" "}
          <button
            type="button"
            onClick={() => onOpenTask(task.number)}
            className="inline cursor-pointer rounded-sm text-left wrap-anywhere text-blue outline-none hover:underline focus-visible:outline-2 focus-visible:outline-brand-light"
          >
            &quot;{task.layer && `[${task.layer}] `}
            {task.name}&quot;
          </button>
        </p>
        {urls.length ? (
          <div className="mt-2">
            <b className="font-semibold">{urls.length > 1 ? "PRs" : "PR"}:</b>
            <ul className="my-0.5 list-disc pl-5 marker:text-ink-soft">
              {urls.map((url) => (
                <li key={url} className="py-0.5">
                  <ExternalLink href={url}>{url}</ExternalLink>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="mt-2 text-ink-soft italic">Sem PR.</p>
        )}
        <div className="mt-2.5 flex flex-col gap-2 rounded-[3px] border-l-4 border-line py-[3px] pl-[13px]">
          <span className="flex items-center gap-[9px]">
            <ProjectLogo project={project} size="sm" />
            <b className="min-w-0 font-semibold wrap-anywhere">
              {project.name}
            </b>
          </span>
          <span className="flex flex-wrap items-center gap-[9px] text-[13px] text-ink-soft tabular-nums">
            <PersonAvatar person={finishedBy} size="sm" />
            <TypeChip type={type} />
            {points && <span>{points} SP</span>}
            <span>#{task.number}</span>
          </span>
        </div>
      </div>
    </article>
  );
}
