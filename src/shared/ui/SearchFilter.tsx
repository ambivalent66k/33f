import { TextField, InputAdornment } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { useState } from 'react';

interface SearchFilterProps {
  onFilterChange: (filter: string) => void;
  placeholder?: string;
  label?: string;
}

export const SearchFilter = ({ 
  onFilterChange, 
  placeholder = "Поиск...",
  label = "Поиск"
}: SearchFilterProps) => {
  const [filterValue, setFilterValue] = useState('');

  const handleFilterChange = (value: string) => {
    setFilterValue(value);
    onFilterChange(value);
  };

  return (
    <TextField
      size="small"
      label={label}
      placeholder={placeholder}
      value={filterValue}
      onChange={(e) => handleFilterChange(e.target.value)}
      InputProps={{
        startAdornment: (
          <InputAdornment position="start">
            <SearchIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
          </InputAdornment>
        ),
      }}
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
  );
};
