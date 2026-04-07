import React from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import FilterListIcon from '@mui/icons-material/FilterList';
import { ColumnsButton, CreateButton, ExportButton, FilterButton, TopToolbar } from 'react-admin';
import FilterBuilderPanel from './FilterBuilderPanel';
import type { FilterSet } from './types';

export interface FilterBuilderToolbarProps {
  panelOpen: boolean;
  setPanelOpen: (open: boolean) => void;
  filterSet: FilterSet;
  onFilterSetChange: (fs: FilterSet) => void;
  onApply: () => void;
  onSave: () => void;
}

const FilterBuilderToolbar: React.FC<FilterBuilderToolbarProps> = ({
  panelOpen,
  setPanelOpen,
  filterSet,
  onFilterSetChange,
  onApply,
  onSave,
}) => {
  return (
    <Box sx={{ width: '100%' }}>
      <TopToolbar>
        <FilterButton />
        <ColumnsButton />
        <Button
          size="small"
          startIcon={<FilterListIcon />}
          onClick={() => setPanelOpen(!panelOpen)}
          variant={panelOpen ? 'contained' : 'outlined'}
          aria-expanded={panelOpen}
          aria-label="Advanced Filters"
        >
          Advanced Filters
        </Button>
        <CreateButton />
        <ExportButton />
      </TopToolbar>
      {panelOpen && (
        <Box sx={{ px: 2, pb: 2 }}>
          <FilterBuilderPanel
            filterSet={filterSet}
            onChange={onFilterSetChange}
            onApply={onApply}
            onSave={onSave}
          />
        </Box>
      )}
    </Box>
  );
};

export default FilterBuilderToolbar;
