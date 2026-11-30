import api from "./axios";

export const getQuestionSets = async (sortOrder) => {
  const response = await api.get("/questionSet/all", {
    params: { sort: sortOrder, open: true },
  });
  return response.data;
};

export const getMyQuestionSets = async () => {
  const response = await api.get("/questionSet/mySets");
  return response.data;
};

export const createQuestionSet = async ({
  title,
  category,
  description,
  open,
}) => {
  // 백엔드는 @RequestBody QuestionSetCreateDTO 로 JSON 본문을 받는다.
  const response = await api.post("/questionSet/create", {
    title,
    category,
    description,
    open,
  });
  return response.data;
};

export const updateQuestionSet = async (setId, questionSet) => {
  const response = await api.put(`/questionSet/${setId}/update`, questionSet);
  return response.data;
};

export const deleteQuestionSet = async (setId) => {
  const response = await api.delete(`/questionSet/${setId}/delete`);
  return response.data;
};

export const bringQuestions = async (fromId, { questionIds, toIds }) => {
  const response = await api.post(`/questionSet/${fromId}`, {
    questionIds,
    toIds,
  });
  return response.data;
};

export const bringQuestionSet = async (fromId, selectedQuestionIds) => {
  const response = await api.post(
    `/questionSet/${fromId}/new`,
    selectedQuestionIds,
  );
  return response.data;
};
