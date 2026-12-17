"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { errorMessage } from "@/services/api/api-error";
import { tasksService } from "@/services/tasks/tasks-service";
import { downloadFile } from "@/utils/download-file";

export function useExportTasks() {
  return useMutation({
    mutationFn: tasksService.exportSheet,
    onSuccess: (file) => {
      downloadFile(file, "looma-tarefas.csv");
      toast("Planilha exportada com os filtros atuais.");
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
}
