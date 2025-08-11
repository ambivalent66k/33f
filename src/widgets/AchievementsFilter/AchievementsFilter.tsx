import { useState } from "react";
import {
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Box,
} from "@mui/material";
import styles from "./AchievementsFilter.module.css";

export const AchievementsFilter = ({ onFilterChange }) => {
  const [selectedFilter, setSelectedFilter] = useState("all");

  const handleChange = (event) => {
    const value = event.target.value;
    setSelectedFilter(value);
    onFilterChange(value);
  };

  return (
    <Box className={styles.container}>
      <FormControl className={styles.selectControl} variant="outlined">
        <InputLabel id="achievement-filter-label">Фильтр по статусу</InputLabel>
        <Select
          labelId="achievement-filter-label"
          id="achievement-filter"
          value={selectedFilter}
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
