"use client";

import { ImagePlusIcon } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type DragEvent,
} from "react";

import { StoredImage } from "@/components/common/markdown";
import { Field } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { useUploadImage } from "@/hooks/files/use-upload-image";
import { cn } from "@/lib/utils";
import { errorMessage } from "@/services/api/api-error";
import { IMAGE_ACCEPT, imageProblem } from "@/utils/image-file";
import { storedFileId } from "@/utils/stored-file";
import type { TaskType } from "@/types/api";
import { descriptionTemplate, restoreLabels } from "@/utils/task-description";

interface DescriptionFieldProps {
  /** Define os rótulos que o campo tem. */
  type: TaskType;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  /** Avisa enquanto uma imagem sobe, para o formulário não ser enviado. */
  onUploading: (uploading: boolean) => void;
}

const MAX_MEGABYTES = 10;
const IMAGES = /!\[[^\]]*\]\(([^\s)]+)\)/g;

/** Descrição com os rótulos do tipo e imagens (TAR-07 a TAR-26). */
export function DescriptionField({
  type,
  value,
  onChange,
  error,
  onUploading,
}: DescriptionFieldProps) {
  const textarea = useRef<HTMLTextAreaElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  /** O texto mais novo, porque a pessoa pode digitar enquanto a imagem sobe. */
  const latest = useRef(value);
  const upload = useUploadImage();
  const [uploading, setUploading] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  // O formulário também muda o texto, quando o tipo é trocado.
  useEffect(() => {
    latest.current = value;
  }, [value]);

  const free = type === "adjustment";

  const change = (next: string) => {
    latest.current = next;
    onChange(next);
  };

  async function addImages(files: File[]) {
    setProblem(null);
    setUploading(true);
    onUploading(true);
    try {
      for (const file of files) {
        const reason = imageProblem(file, MAX_MEGABYTES);
        if (reason) {
          setProblem(reason);
          continue;
        }
        const { url } = await upload.mutateAsync(file);
        const at = textarea.current?.selectionEnd ?? latest.current.length;
        const before = latest.current.slice(0, at);
        const line = before === "" || before.endsWith("\n") ? "" : "\n";
        change(
          `${before}${line}![Imagem](${url})\n${latest.current.slice(at)}`,
        );
      }
    } catch (cause) {
      setProblem(errorMessage(cause));
    } finally {
      setUploading(false);
      onUploading(false);
    }
  }

  const paste = (event: ClipboardEvent) => {
    const files = [...event.clipboardData.files];
    if (!files.length) return;
    event.preventDefault();
    void addImages(files);
  };
  const drop = (event: DragEvent) => {
    setDragging(false);
    const files = [...event.dataTransfer.files];
    if (!files.length) return;
    event.preventDefault();
    void addImages(files);
  };

  const images = [...value.matchAll(IMAGES)]
    .map(([, url]) => storedFileId(url))
    .filter((id) => id !== null);

  return (
    <div
      onPaste={paste}
      onDrop={drop}
      onDragOver={(event) => {
        if (!event.dataTransfer.types.includes("Files")) return;
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
    >
      <Field
        label={free ? "Descrição (opcional)" : "Descrição"}
        hint={
          free
            ? "Escreva do seu jeito, se o nome não explicar tudo."
            : "Preencha depois de cada rótulo."
        }
        error={error}
      >
        {(control) => (
          <Textarea
            {...control}
            ref={textarea}
            value={value}
            className="min-h-40"
            placeholder={free ? "Escreva algo" : undefined}
            onChange={(event) => {
              const next = event.target.value;
              if (free || next.trim()) return change(next);
              // TAR-23: o campo nunca fica vazio.
              const template = descriptionTemplate(type);
              change(template);
              const end = template.indexOf("\n");
              requestAnimationFrame(() =>
                textarea.current?.setSelectionRange(end, end),
              );
            }}
            onBlur={() => {
              // TAR-24: rótulo apagado volta ao lugar dele.
              const next = restoreLabels(type, value);
              if (next !== value) change(next);
            }}
          />
        )}
      </Field>
      <input
        ref={picker}
        type="file"
        hidden
        multiple
        accept={IMAGE_ACCEPT}
        onChange={(event) => {
          void addImages([...(event.target.files ?? [])]);
          event.target.value = "";
        }}
      />
      <button
        type="button"
        disabled={uploading}
        onClick={() => picker.current?.click()}
        className={cn(
          "mt-3 flex min-h-16 w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-dashed border-line px-3 text-[13px] text-ink-soft outline-none hover:border-ink-soft focus-visible:outline-2 focus-visible:outline-brand-light",
          dragging && "border-brand text-ink",
        )}
      >
        <ImagePlusIcon aria-hidden className="size-4 shrink-0" />
        {uploading
          ? "Enviando a imagem..."
          : "Imagens (opcional): cole, arraste ou escolha uma ou mais"}
      </button>
      {problem && (
        <p role="alert" className="mt-1.5 text-xs text-red">
          {problem}
        </p>
      )}
      {images.length > 0 && (
        <div className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-2 [&_img]:h-24 [&_img]:w-full [&_img]:object-cover">
          {images.map((id, index) => (
            <StoredImage key={`${id} ${index}`} id={id} alt="" />
          ))}
        </div>
      )}
    </div>
  );
}
