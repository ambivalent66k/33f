import { TextField, Box, Typography } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { useState } from 'react';

interface TableFilterProps {
  onFilterChange: (filter: string) => void;
  placeholder?: string;
  label?: string;
}

export const TableFilter = ({ 
  onFilterChange, 
  placeholder = "Поиск...",
  label = "Фильтр"
}: TableFilterProps) => {
  const [filterValue, setFilterValue] = useState('');

  const handleFilterChange = (value: string) => {
    setFilterValue(value);
    onFilterChange(value);
  };

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <SearchIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
      <TextField
        size="small"
        label={label}
        placeholder={placeholder}
        value={filterValue}
        onChange={(e) => handleFilterChange(e.target.value)}
        sx={{
          minWidth: 280,
          '& .MuiOutlinedInput-root': {
            '&:hover fieldset': {
              borderColor: '#2F80ED',
            },
            '&.Mui-focused fieldset': {
              borderColor: '#2F80ED',
            },
          },
        }}
      />
    </Box>
  );
};
