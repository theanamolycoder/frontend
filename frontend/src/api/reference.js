// Reference-data lookup helpers built on top of query hooks.
// Fetches students, assignments, questions, teachers, detectors, and saved views once
// and exposes synchronous *ById lookups so components can stay simple.
import { useMemo } from "react";
import {
  useStudents, useAssignments, useQuestions, useTeachers, useDetectors, useSavedViews,
} from "./hooks";

export function useReferenceData() {
  const students = useStudents();
  const assignments = useAssignments();
  const questions = useQuestions();
  const teachers = useTeachers();
  const detectors = useDetectors();
  const savedViews = useSavedViews();

  const value = useMemo(() => {
    const studentsById = Object.fromEntries((students.data || []).map((s) => [s.id, s]));
    const assignmentsById = Object.fromEntries((assignments.data || []).map((a) => [a.id, a]));
    const questionsById = Object.fromEntries((questions.data || []).map((q) => [q.id, q]));
    const teachersById = Object.fromEntries((teachers.data || []).map((t) => [t.id, t]));
    const detectorsById = Object.fromEntries((detectors.data || []).map((d) => [d.id, d]));
    return {
      studentsById,
      assignmentsById,
      questionsById,
      teachersById,
      detectorsById,
      students: students.data || [],
      assignments: assignments.data || [],
      questions: questions.data || [],
      teachers: teachers.data || [],
      detectors: detectors.data || [],
      savedViews: savedViews.data || [],
      isLoading: students.isLoading || assignments.isLoading || questions.isLoading || teachers.isLoading || detectors.isLoading || savedViews.isLoading,
      isError: students.isError || assignments.isError || questions.isError || teachers.isError || detectors.isError || savedViews.isError,
    };
  }, [students.data, assignments.data, questions.data, teachers.data, detectors.data, savedViews.data,
      students.isLoading, assignments.isLoading, questions.isLoading, teachers.isLoading, detectors.isLoading, savedViews.isLoading,
      students.isError, assignments.isError, questions.isError, teachers.isError, detectors.isError, savedViews.isError]);

  return value;
}
