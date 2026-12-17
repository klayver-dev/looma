"use client";

import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

import { teamKeys } from "@/hooks/team/team-query-keys";
import { errorMessage } from "@/services/api/api-error";
import { teamService } from "@/services/team/team-service";
import type { MemberStatsQuery } from "@/types/member-stats-query";
import type { DayRange } from "@/types/period";
import { downloadFile } from "@/utils/download-file";

/** Pessoas do time. Com `active`, deixa de fora quem já saiu. */
export function useMembers(active?: boolean) {
  return useQuery({
    queryKey: teamKeys.members(active),
    queryFn: () => teamService.listMembers(active),
    staleTime: 5 * 60_000,
  });
}

/** Números de cada pessoa do time (TEL-48). Só o admin pode ver. */
export function useMemberStats(query: MemberStatsQuery) {
  return useQuery({
    queryKey: teamKeys.stats(query),
    queryFn: () => teamService.listStats(query),
    placeholderData: keepPreviousData,
  });
}

/** Números da pessoa no período, ao lado da média do time (TEL-50 a TEL-54). */
export function useMemberAnalysis(personId: string, range: DayRange) {
  return useQuery({
    queryKey: teamKeys.analysis(personId, range),
    queryFn: () => teamService.getAnalysis(personId, range),
    // Trocar o período mantém os números; trocar de pessoa, não.
    placeholderData: (previous) =>
      previous?.person.id === personId ? previous : undefined,
  });
}

/** Conta na hora, porque as tarefas mudam enquanto a tela está aberta. */
export function useMemberRemoval(personId: string) {
  return useQuery({
    queryKey: teamKeys.removal(personId),
    queryFn: () => teamService.getRemoval(personId),
    staleTime: 0,
    gcTime: 0,
  });
}

export function useExportMemberStats() {
  return useMutation({
    mutationFn: teamService.exportStats,
    onSuccess: (file) => {
      downloadFile(file, "looma-time.csv");
      toast("Planilha exportada com os filtros atuais.");
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
}

/** Quem se cadastrou e está sem time. Só o admin pode ver (ACE-05). */
export function useCandidates(search = "", enabled = true) {
  return useQuery({
    queryKey: teamKeys.candidates(search),
    queryFn: () => teamService.listCandidates(search),
    enabled,
  });
}
