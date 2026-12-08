'use client';

import { useAcademicForm } from '@/features/protected/academic/hooks/use-academic-form';
import { useInstitutionSlug } from '@/features/protected/academic/hooks/use-institution-slug';
import { answerComplaintAction } from '../actions/answer-complaint';
import { validateAnswer } from '../data/attention-data';
import type { AnswerComplaintState, AnswerValues, Complaint } from '../types';

// The answer form of a pending sheet: checked here (10 to 4000 characters) and again by the API
export const useAnswerComplaint = (complaint: Complaint, onAnswered: (complaint: Complaint) => void): AnswerComplaintState => {
  const slug = useInstitutionSlug();
  return useAcademicForm<AnswerValues, Complaint>({
    initial: { response: '' },
    validate: validateAnswer,
    save: (values) => answerComplaintAction(slug, complaint.id, { response: values.response.trim() }),
    onSaved: onAnswered,
  });
};
