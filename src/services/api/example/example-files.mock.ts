import { newId } from "./example-db.mock";
import { created, fail, ok, route, type ExampleRoute } from "./example-router.mock";

const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];
const IMAGE_LIMIT = 10 * 1024 * 1024;

/** Arquivo enviado, já lido pelo adaptador. */
export interface ExampleFile {
  type: string;
  size: number;
  dataUrl: string;
}

export async function readUpload(form: FormData): Promise<ExampleFile | null> {
  const file = form.get("file");
  if (!(file instanceof Blob)) return null;
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
  return { type: file.type, size: file.size, dataUrl };
}

/** Confere o tipo e o tamanho e devolve o endereço da imagem. */
export function readImage(body: unknown, limit: number): string {
  const file = body as ExampleFile | null;
  if (!file) fail("MALFORMED_REQUEST");
  if (!IMAGE_TYPES.includes(file.type)) fail("UNSUPPORTED_FILE");
  if (file.size > limit) fail("FILE_TOO_LARGE");
  return file.dataUrl;
}

export const fileRoutes: ExampleRoute[] = [
  route("POST", "/files/images", "member", ({ db, body }) => {
    const id = newId();
    db.files[id] = readImage(body, IMAGE_LIMIT);
    return created({ id, url: `/v1/files/${id}` });
  }),

  route("GET", "/files/:id", "user", ({ db, params }) =>
    ok(db.files[params.id] ?? fail("NOT_FOUND")),
  ),
];
