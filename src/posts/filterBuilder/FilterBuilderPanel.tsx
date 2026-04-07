import React from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import AddIcon from '@mui/icons-material/Add';
import FilterClauseRow from './FilterClauseRow';
import { FIELD_DEFINITIONS } from './fieldDefinitions';
import type { FilterClause, FilterSet } from './types';

export interface FilterBuilderPanelProps {
  filterSet: FilterSet;
  onChange: (filterSet: FilterSet) => void;
  onApply: () => void;
  onSave: () => void;
}

const FilterBuilderPanel: React.FC<FilterBuilderPanelProps> = ({
  filterSet,
  onChange,
  onApply,
  onSave,
}) => {
  const handleLogicChange = (_: React.MouseEvent, value: 'AND' | 'OR' | null) => {
    if (value !== null) {
      onChange({ ...filterSet, logic: value });
    }
  };

  const handleClauseChange = (updated: FilterClause) => {
    onChange({
      ...filterSet,
      clauses: filterSet.clauses.map((c) => (c.id === updated.id ? updated : c)),
    });
  };

  const handleRemoveClause = (id: string) => {
    onChange({ ...filterSet, clauses: filterSet.clauses.filter((c) => c.id !== id) });
  };

  const handleAddClause = () => {
    const firstField = FIELD_DEFINITIONS[0];
    const id = typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2);
    const newClause: FilterClause = {
      id,
      field: firstField.name,
      operator: firstField.supportedOperators[0],
      value: '',
    };
    onChange({ ...filterSet, clauses: [...filterSet.clauses, newClause] });
  };

  return (
    <Box
      sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 1, bgcolor: 'background.paper' }}
      aria-label="Filter builder panel"
    >
      {/* Logic operator selector */}
      <Box display="flex" alignItems="center" gap={2} mb={2}>
        <Typography variant="body2" color="text.secondary">
          Match
        </Typography>
        <ToggleButtonGroup
          value={filterSet.logic}
          exclusive
          onChange={handleLogicChange}
          size="small"
          aria-label="Logic operator"
        >
          <ToggleButton value="AND" aria-label="AND">
            AND
          </ToggleButton>
          <ToggleButton value="OR" aria-label="OR">
            OR
          </ToggleButton>
        </ToggleButtonGroup>
        <Typography variant="body2" color="text.secondary">
          of the following conditions
        </Typography>
      </Box>

      <Divider sx={{ mb: 2 }} />

      {/* Clause rows */}
      <Box display="flex" flexDirection="column" gap={1.5} mb={2}>
        {filterSet.clauses.map((clause) => (
          <FilterClauseRow
            key={clause.id}
            clause={clause}
            onChange={handleClauseChange}
            onRemove={handleRemoveClause}
          />
        ))}
      </Box>

      {/* Add clause */}
      <Button
        size="small"
        startIcon={<AddIcon />}
        onClick={handleAddClause}
        aria-label="Add clause"
      >
        Add clause
      </Button>

      <Divider sx={{ my: 2 }} />

      {/* Action buttons */}
      <Box display="flex" gap={1}>
        <Button variant="contained" size="small" onClick={onApply} aria-label="Apply filters">
          Apply
        </Button>
        <Button variant="outlined" size="small" onClick={onSave} aria-label="Save filter">
          Save filter
        </Button>
      </Box>
    </Box>
  );
};

export default FilterBuilderPanel;
