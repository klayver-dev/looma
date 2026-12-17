"use client";

import { useMutation } from "@tanstack/react-query";

import { filesService } from "@/services/files/files-service";

export function useUploadImage() {
  return useMutation({ mutationFn: filesService.uploadImage });
}
