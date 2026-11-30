import api from "./axios";

// 백엔드는 질문 내용을 @RequestBody String 으로 받으므로 본문에 텍스트 그대로 보낸다.
const textBody = { headers: { "Content-Type": "text/plain" } };

export const createQuestion = async (setId, { contents }) => {
  const response = await api.post(
    `/question/${setId}/create`,
    contents,
    textBody,
  );
  return response.data;
};

export const updateQuestion = async (setId, id, { contents }) => {
  const response = await api.put(
    `/question/${setId}/${id}/update`,
    contents,
    textBody,
  );
  return response.data;
};

export const deleteQuestion = async (setId, ids) => {
  const response = await api.delete(`/question/${setId}/delete`, {
    data: [ids],
  });
  return response.data;
};
