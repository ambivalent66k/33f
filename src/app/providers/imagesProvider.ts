import { api } from "@shared/api/api";
import { ImageResponse } from "@shared/api/types";

export const uploadImage = (file: File) => {
  const formData = new FormData();
  formData.append("image", file);

  return api
    .post<ImageResponse>("/images", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    })
    .then((res) => res.data);
};
