import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
  typography: {
    fontFamily: '"ALS Hauss", Arial, sans-serif',
    fontSize: 16, // базовый размер шрифта
    fontWeightRegular: 400, // обычный вес
    fontWeightMedium: 500, // для заголовков и выделений
    allVariants: {
      fontWeight: 400, // можно задать общий вес для всех вариантов
      fontSize: "16px", // общий размер шрифта для всех текстов
    },
  },
});
