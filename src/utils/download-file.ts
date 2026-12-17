/** Baixa um arquivo que veio da API. */
export function downloadFile(file: Blob, name: string) {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  // O navegador ainda lê o endereço logo depois do clique.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
