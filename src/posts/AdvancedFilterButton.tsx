import * as React from 'react';
import { useState } from 'react';
import { Button, Badge } from '@mui/material';
import FilterListIcon from '@mui/icons-material/FilterList';
import { useListContext } from 'react-admin';
import { AdvancedFilterBuilder } from './AdvancedFilterBuilder';

export const AdvancedFilterButton = () => {
    const [open, setOpen] = useState(false);
    const { filterValues } = useListContext();
    
    const advancedFilterCount = filterValues._advanced?.clauses?.length || 0;

    return (
        <>
            <Button
                startIcon={
                    <Badge badgeContent={advancedFilterCount} color="primary">
                        <FilterListIcon />
                    </Badge>
                }
                onClick={() => setOpen(true)}
            >
                Advanced Filters
            </Button>
            <AdvancedFilterBuilder open={open} onClose={() => setOpen(false)} />
        </>
    );
};
