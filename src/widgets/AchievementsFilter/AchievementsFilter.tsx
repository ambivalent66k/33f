import { useCallback } from "react";
import {
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Box,
} from "@mui/material";
import styles from "./AchievementsFilter.module.css";

type Props = {
  value: "all" | "earned" | "in_progress" | "not_earned";
  onFilterChange: (value: "all" | "earned" | "in_progress" | "not_earned") => void;
};

export const AchievementsFilter = ({ value, onFilterChange }: Props) => {
  const handleChange = useCallback((event) => {
    const v = event.target.value;
    onFilterChange(v);
  }, [onFilterChange]);

  return (
    <Box className={styles.container}>
      <FormControl className={styles.selectControl} variant="outlined">
        <InputLabel id="achievement-filter-label">Фильтр по статусу</InputLabel>
        <Select
          labelId="achievement-filter-label"
          id="achievement-filter"
          value={value}
          label="Фильтр по статусу"
          onChange={handleChange}
        >
          <MenuItem value="all">Все</MenuItem>
          <MenuItem value="earned">Получены</MenuItem>
          <MenuItem value="in_progress">В процессе</MenuItem>
          <MenuItem value="not_earned">Не получены</MenuItem>
        </Select>
      </FormControl>
    </Box>
  );
};
