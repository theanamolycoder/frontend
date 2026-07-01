import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "./client";

// ---------- Reference data ----------
export const useDetectors = () =>
  useQuery({ queryKey: ["detectors"], queryFn: async () => (await apiClient.get("/detectors")).data, staleTime: 5 * 60_000 });

export const useStudents = () =>
  useQuery({ queryKey: ["students"], queryFn: async () => (await apiClient.get("/students")).data, staleTime: 5 * 60_000 });

export const useAssignments = () =>
  useQuery({ queryKey: ["assignments"], queryFn: async () => (await apiClient.get("/assignments")).data, staleTime: 5 * 60_000 });

export const useQuestions = () =>
  useQuery({ queryKey: ["questions"], queryFn: async () => (await apiClient.get("/questions")).data, staleTime: 5 * 60_000 });

export const useTeachers = () =>
  useQuery({ queryKey: ["teachers"], queryFn: async () => (await apiClient.get("/teachers")).data, staleTime: 5 * 60_000 });

export const useSavedViews = () =>
  useQuery({ queryKey: ["saved_views"], queryFn: async () => (await apiClient.get("/saved-views")).data, staleTime: 5 * 60_000 });

// ---------- Investigations ----------
export const useInvestigations = (filters = {}) =>
  useQuery({
    queryKey: ["investigations", filters],
    queryFn: async () => {
      const params = {};
      if (filters.status && filters.status !== "all") params.status = filters.status;
      if (filters.risk && filters.risk !== "all") params.risk = filters.risk;
      if (filters.q) params.q = filters.q;
      const { data } = await apiClient.get("/investigations", { params });
      return data;
    },
    staleTime: 30_000,
  });

export const useInvestigation = (id) =>
  useQuery({
    queryKey: ["investigations", id],
    queryFn: async () => (await apiClient.get(`/investigations/${id}`)).data,
    enabled: !!id,
    staleTime: 30_000,
  });

export const useEvidence = (id) =>
  useQuery({
    queryKey: ["evidence", id],
    queryFn: async () => (await apiClient.get(`/investigations/${id}/evidence`)).data,
    enabled: !!id,
    staleTime: 60_000,
  });

export const useTimeline = (id) =>
  useQuery({
    queryKey: ["timeline", id],
    queryFn: async () => (await apiClient.get(`/investigations/${id}/timeline`)).data,
    enabled: !!id,
    staleTime: 60_000,
  });

export const useCorrelations = (id) =>
  useQuery({
    queryKey: ["correlations", id],
    queryFn: async () => (await apiClient.get(`/investigations/${id}/correlations`)).data,
    enabled: !!id,
    staleTime: 60_000,
  });

export const useConflicts = (id) =>
  useQuery({
    queryKey: ["conflicts", id],
    queryFn: async () => (await apiClient.get(`/investigations/${id}/conflicts`)).data,
    enabled: !!id,
    staleTime: 60_000,
  });

export const useGraph = (id) =>
  useQuery({
    queryKey: ["graph", id],
    queryFn: async () => (await apiClient.get(`/investigations/${id}/graph`)).data,
    enabled: !!id,
    staleTime: 60_000,
  });

export const useCode = (id) =>
  useQuery({
    queryKey: ["code", id],
    queryFn: async () => (await apiClient.get(`/investigations/${id}/code`)).data,
    enabled: !!id,
    staleTime: 5 * 60_000,
  });

export const useReplay = (id) =>
  useQuery({
    queryKey: ["replay", id],
    queryFn: async () => (await apiClient.get(`/investigations/${id}/replay`)).data,
    enabled: !!id,
    staleTime: 5 * 60_000,
  });

export const useDetectorRuntime = (id) =>
  useQuery({
    queryKey: ["detector_runtime", id],
    queryFn: async () => (await apiClient.get(`/investigations/${id}/detector-runtime`)).data,
    enabled: !!id,
    staleTime: 60_000,
  });

export const useAttachments = (id) =>
  useQuery({
    queryKey: ["attachments", id],
    queryFn: async () => (await apiClient.get(`/investigations/${id}/attachments`)).data,
    enabled: !!id,
    staleTime: 15_000,
  });

// ---------- Mutations ----------
export const useRecordDecision = (id) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload) => (await apiClient.post(`/investigations/${id}/decision`, payload)).data,
    onSuccess: (data) => {
      qc.setQueryData(["investigations", id], data);
      qc.invalidateQueries({ queryKey: ["investigations"] });
    },
  });
};

export const useBulkAction = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload) => (await apiClient.post("/investigations/bulk", payload)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["investigations"] });
    },
  });
};

export const useUploadAttachment = (id) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (file) => {
      const meta = { name: file.name, size: file.size, contentType: file.type };
      const { data } = await apiClient.post(`/investigations/${id}/attachments`, meta);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["attachments", id] }),
  });
};

export const useDeleteAttachment = (id) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (attId) => (await apiClient.delete(`/investigations/${id}/attachments/${attId}`)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["attachments", id] }),
  });
};
