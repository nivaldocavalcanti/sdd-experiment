import React from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import FilterListIcon from '@mui/icons-material/FilterList';
import { ColumnsButton, CreateButton, ExportButton, FilterButton, TopToolbar } from 'react-admin';
import FilterBuilderPanel from './FilterBuilderPanel';
import FilterChipBar from './FilterChipBar';
import { useFilterState } from './useFilterState';

const FilterBuilderToolbar: React.FC = () => {
  const {
    filterSet,
    panelOpen,
    setPanelOpen,
    updateFilterSet,
    applyFilters,
    saveFilters,
    removeClause,
  } = useFilterState();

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
      <FilterChipBar filterSet={filterSet} onRemoveClause={removeClause} />
      {panelOpen && (
        <Box sx={{ px: 2, pb: 2 }}>
          <FilterBuilderPanel
            filterSet={filterSet}
            onChange={updateFilterSet}
            onApply={applyFilters}
            onSave={saveFilters}
          />
        </Box>
      )}
    </Box>
  );
};

export default FilterBuilderToolbar;
