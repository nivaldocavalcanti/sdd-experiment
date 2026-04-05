import * as React from 'react';
import { Button, Box, Chip, Stack } from '@mui/material';
import FilterListIcon from '@mui/icons-material/FilterList';
import { useAdvancedFilters } from './useAdvancedFilters';
import { AdvancedFilterBuilder } from './AdvancedFilterBuilder';
import { FilterGroup, FilterClause } from './advancedFilterUtils';

export const AdvancedFilterButton = () => {
    const {
        isBuilderOpen,
        toggleBuilder,
        currentFilter,
        applyFilter,
        savedFilters,
        saveFilter,
    } = useAdvancedFilters();

    return (
        <>
            <Button
                startIcon={<FilterListIcon />}
                onClick={toggleBuilder}
                size="small"
                color="primary"
            >
                Advanced Filter
            </Button>
            <AdvancedFilterBuilder
                open={isBuilderOpen}
                onClose={toggleBuilder}
                initialFilter={currentFilter}
                onApply={applyFilter}
                onSave={saveFilter}
                savedFilters={savedFilters}
            />
        </>
    );
};

export const AdvancedFilterChips = () => {
    const { currentFilter, applyFilter, clearFilters } = useAdvancedFilters();

    if (!currentFilter.children || currentFilter.children.length === 0) {
        return null;
    }

    const removeClause = (id: string) => {
        const removeChild = (group: FilterGroup): FilterGroup => {
            return {
                ...group,
                children: group.children
                    .filter(child => child.id !== id)
                    .map(child =>
                        'children' in child ? removeChild(child) : child
                    ),
            };
        };
        const newFilter = removeChild(currentFilter);
        if (newFilter.children.length === 0) {
            clearFilters();
        } else {
            applyFilter(newFilter);
        }
    };

    const renderChips = (group: FilterGroup): React.ReactNode[] => {
        const chips: React.ReactNode[] = [];
        group.children.forEach(child => {
            if ('children' in child) {
                chips.push(...renderChips(child));
            } else {
                const clause = child as FilterClause;
                chips.push(
                    <Chip
                        key={clause.id}
                        label={`${clause.field} ${clause.operator} ${
                            Array.isArray(clause.value)
                                ? clause.value.join(' - ')
                                : clause.value
                        }`}
                        onDelete={() => removeClause(clause.id)}
                        size="small"
                        sx={{ mr: 1, mb: 1 }}
                    />
                );
            }
        });
        return chips;
    };

    return (
        <Box sx={{ mb: 1 }}>
            <Stack direction="row" flexWrap="wrap" alignItems="center">
                {renderChips(currentFilter)}
                <Button size="small" onClick={clearFilters}>
                    Clear Advanced
                </Button>
            </Stack>
        </Box>
    );
};
