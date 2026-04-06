import React from 'react';
import Box from '@mui/material/Box';
import FilterChip from './FilterChip';
import type { FilterSet } from './types';

export interface FilterChipBarProps {
  filterSet: FilterSet;
  onRemoveClause: (id: string) => void;
}

const FilterChipBar: React.FC<FilterChipBarProps> = ({ filterSet, onRemoveClause }) => {
  if (filterSet.clauses.length === 0) {
    return null;
  }

  return (
    <Box display="flex" flexWrap="wrap" gap={1} mb={1}>
      {filterSet.clauses.map((clause) => (
        <FilterChip key={clause.id} clause={clause} onRemove={onRemoveClause} />
      ))}
    </Box>
  );
};

export default FilterChipBar;
