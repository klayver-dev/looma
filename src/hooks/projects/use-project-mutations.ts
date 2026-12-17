"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { projectsService } from "@/services/projects/projects-service";
import type {
  ProjectInput,
  ProjectUpdateInput,
  VersionInput,
} from "@/types/api";

/** O nome e a logo aparecem nas tarefas, então tudo é buscado de novo. */
function useProjectAction<Input, Result>(
  run: (input: Input) => Promise<Result>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: run,
    onSuccess: () => void queryClient.invalidateQueries(),
  });
}

export const useCreateProject = () =>
  useProjectAction((input: ProjectInput) => projectsService.create(input));

export const useUpdateProject = (projectId: string) =>
  useProjectAction((input: ProjectUpdateInput) =>
    projectsService.update(projectId, input),
  );

/** Envia a logo nova, ou tira a que existe quando vem `null`. */
export const useSaveLogo = () =>
  useProjectAction(
    async ({ projectId, file }: { projectId: string; file: File | null }) => {
      if (file) await projectsService.saveLogo(projectId, file);
      else await projectsService.removeLogo(projectId);
    },
  );

export const useCreateVersion = (projectId: string) =>
  useProjectAction((input: VersionInput) =>
    projectsService.createVersion(projectId, input),
  );

export const useReleaseVersion = (projectId: string) =>
  useProjectAction((version: number) =>
    projectsService.releaseVersion(projectId, version),
  );
