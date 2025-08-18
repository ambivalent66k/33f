import { FormControl, InputLabel, Select, MenuItem, SelectChangeEvent } from '@mui/material';
import { useState } from 'react';

interface IdNameFilterProps {
  onFilterChange: (filter: { type: string }) => void;
  filterTypes?: Array<{ value: string; label: string }>;
}

export const IdNameFilter = ({ 
  onFilterChange,
  filterTypes = [
    { value: 'all', label: 'Все' },
    { value: 'id', label: 'По ID' },
    { value: 'name', label: 'По названию' }
  ]
}: IdNameFilterProps) => {
  const [filterType, setFilterType] = useState('all');

  const handleTypeChange = (event: SelectChangeEvent) => {
    const newType = event.target.value;
    setFilterType(newType);
    onFilterChange({ type: newType });
  };

  return (
    <FormControl size="small" sx={{ minWidth: 120 }}>
      <InputLabel>Фильтр</InputLabel>
      <Select
        value={filterType}
        label="Фильтр"
        onChange={handleTypeChange}
      >
        {filterTypes.map((type) => (
          <MenuItem key={type.value} value={type.value}>
            {type.label}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
};
