import { apiClient } from "@/services/api/api-client";
import type {
  FinishResult,
  HistoryEvent,
  NextNumber,
  StatusCount,
  Task,
  TaskInput,
  TaskListItem,
  TaskUpdateInput,
} from "@/types/api";
import type { CursorPage, Page } from "@/types/pagination";
import type { TaskFilters, TaskListQuery } from "@/types/task-filters";

export const tasksService = {
  async list(query: TaskListQuery): Promise<Page<TaskListItem>> {
    const { data } = await apiClient.get<Page<TaskListItem>>("/tasks", {
      params: query,
    });
    return data;
  },

  async counts(filters: TaskFilters): Promise<StatusCount[]> {
    const { data } = await apiClient.get<StatusCount[]>("/tasks/counts", {
      params: filters,
    });
    return data;
  },

  /** Planilha com os filtros atuais e todas as páginas (VIS-14). */
  async exportSheet(query: TaskListQuery): Promise<Blob> {
    const { data } = await apiClient.get<Blob>("/tasks/export", {
      params: { ...query, page: undefined, pageSize: undefined },
      responseType: "blob",
    });
    return data;
  },

  async get(number: number): Promise<Task> {
    const { data } = await apiClient.get<Task>(`/tasks/${number}`);
    return data;
  },

  /** Número provável da próxima tarefa (BRA-15). */
  async nextNumber(): Promise<NextNumber> {
    const { data } = await apiClient.get<NextNumber>("/tasks/next-number");
    return data;
  },

  async create(input: TaskInput): Promise<Task> {
    const { data } = await apiClient.post<Task>("/tasks", input);
    return data;
  },

  async update(number: number, input: TaskUpdateInput): Promise<Task> {
    const { data } = await apiClient.patch<Task>(`/tasks/${number}`, input);
    return data;
  },

  async history(
    number: number,
    cursor: string | null,
  ): Promise<CursorPage<HistoryEvent>> {
    const { data } = await apiClient.get<CursorPage<HistoryEvent>>(
      `/tasks/${number}/history`,
      { params: { cursor: cursor ?? undefined } },
    );
    return data;
  },

  /** Grava o nome da branch na primeira cópia (BRA-08). */
  async saveBranch(number: number): Promise<Task> {
    const { data } = await apiClient.post<Task>(`/tasks/${number}/branch`);
    return data;
  },

  async approve(number: number): Promise<Task> {
    const { data } = await apiClient.post<Task>(`/tasks/${number}/approve`);
    return data;
  },

  async reject(number: number, reason: string): Promise<Task> {
    const { data } = await apiClient.post<Task>(`/tasks/${number}/reject`, {
      reason,
    });
    return data;
  },

  async resubmit(number: number): Promise<Task> {
    const { data } = await apiClient.post<Task>(`/tasks/${number}/resubmit`);
    return data;
  },

  async start(number: number): Promise<Task> {
    const { data } = await apiClient.post<Task>(`/tasks/${number}/start`);
    return data;
  },

  async finish(
    number: number,
    pullRequestUrls: string[],
  ): Promise<FinishResult> {
    const { data } = await apiClient.post<FinishResult>(
      `/tasks/${number}/finish`,
      { pullRequestUrls },
    );
    return data;
  },

  async updatePullRequests(
    number: number,
    pullRequestUrls: string[],
  ): Promise<Task> {
    const { data } = await apiClient.put<Task>(
      `/tasks/${number}/pull-requests`,
      { pullRequestUrls },
    );
    return data;
  },

  async reopen(number: number): Promise<Task> {
    const { data } = await apiClient.post<Task>(`/tasks/${number}/reopen`);
    return data;
  },

  async cancel(number: number): Promise<Task> {
    const { data } = await apiClient.post<Task>(`/tasks/${number}/cancel`);
    return data;
  },

  async transfer(number: number, assigneeId: string): Promise<Task> {
    const { data } = await apiClient.post<Task>(`/tasks/${number}/transfer`, {
      assigneeId,
    });
    return data;
  },

  async updateTime(number: number, seconds: number): Promise<Task> {
    const { data } = await apiClient.put<Task>(`/tasks/${number}/time`, {
      seconds,
    });
    return data;
  },

  async remove(number: number): Promise<void> {
    await apiClient.delete(`/tasks/${number}`);
  },

  async changeStatus(number: number, statusId: string): Promise<Task> {
    const { data } = await apiClient.put<Task>(`/tasks/${number}/status`, {
      statusId,
    });
    return data;
  },
};
