import * as React from 'react';
import { Box, Chip, Stack } from '@mui/material';
import { useListContext } from 'react-admin';
import { AdvancedFilterState } from '../applyAdvancedFilters';

export const AdvancedFilterChips = () => {
    const { filterValues, setFilters } = useListContext();
    
    if (!filterValues._advanced) return null;

    const advancedFilter: AdvancedFilterState = typeof filterValues._advanced === 'string'
        ? JSON.parse(filterValues._advanced)
        : filterValues._advanced;

    if (!advancedFilter.clauses || advancedFilter.clauses.length === 0) return null;

    const removeClause = (index: number) => {
        const newClauses = advancedFilter.clauses.filter((_, i) => i !== index);
        if (newClauses.length === 0) {
            const { _advanced, ...rest } = filterValues;
            setFilters(rest, undefined);
        } else {
            setFilters({
                ...filterValues,
                _advanced: { ...advancedFilter, clauses: newClauses }
            }, undefined);
        }
    };

    return (
        <Box sx={{ mb: 1 }}>
            <Stack direction="row" spacing={1} flexWrap="wrap">
                {advancedFilter.clauses.map((clause, index) => (
                    <Chip
                        key={index}
                        label={`${clause.field} ${clause.operator} ${clause.value}`}
                        onDelete={() => removeClause(index)}
                        size="small"
                        color="primary"
                        variant="outlined"
                    />
                ))}
            </Stack>
        </Box>
    );
};
