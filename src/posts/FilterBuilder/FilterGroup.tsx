import * as React from 'react';
import { Box, Button, Select, MenuItem, Typography, Card } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useTranslate } from 'react-admin';
import {
    FilterGroup,
    FilterClause,
    isFilterGroup,
    LogicalOperator,
} from './types';
import FilterClauseComponent from './FilterClause';

interface FilterGroupProps {
    group: FilterGroup;
    onChange: (group: FilterGroup) => void;
    onRemove?: () => void;
    isRoot?: boolean;
}

const FilterGroupComponent = ({
    group,
    onChange,
    onRemove,
    isRoot = false,
}: FilterGroupProps) => {
    const translate = useTranslate();

    const handleChangeLogic = (e: any) => {
        onChange({ ...group, logic: e.target.value as LogicalOperator });
    };

    const handleChildChange = (
        index: number,
        newChild: FilterClause | FilterGroup
    ) => {
        const newChildren = [...group.children];
        newChildren[index] = newChild;
        onChange({ ...group, children: newChildren });
    };

    const handleRemoveChild = (index: number) => {
        const newChildren = [...group.children];
        newChildren.splice(index, 1);
        onChange({ ...group, children: newChildren });
    };

    const handleAddClause = () => {
        const newClause: FilterClause = {
            id: Math.random().toString(36).substring(7),
            field: 'title',
            operator: 'contains',
            value: '',
        };
        onChange({ ...group, children: [...group.children, newClause] });
    };

    const handleAddGroup = () => {
        const newGroup: FilterGroup = {
            id: Math.random().toString(36).substring(7),
            logic: 'AND',
            children: [],
        };
        onChange({ ...group, children: [...group.children, newGroup] });
    };

    return (
        <Card
            variant="outlined"
            sx={{
                p: 2,
                mb: 2,
                ml: isRoot ? 0 : 2,
                backgroundColor: isRoot ? 'inherit' : 'rgba(0, 0, 0, 0.02)',
            }}
        >
            <Box display="flex" alignItems="center" gap={2} mb={2}>
                <Select
                    size="small"
                    value={group.logic}
                    onChange={handleChangeLogic}
                    sx={{ minWidth: 100 }}
                >
                    <MenuItem value="AND">
                        {translate('filter_builder.logic.and')}
                    </MenuItem>
                    <MenuItem value="OR">
                        {translate('filter_builder.logic.or')}
                    </MenuItem>
                </Select>
                {!isRoot && onRemove && (
                    <Button
                        size="small"
                        color="error"
                        onClick={onRemove}
                        variant="text"
                        aria-label={translate('ra.action.remove')}
                    >
                        {translate('ra.action.remove')}
                    </Button>
                )}
            </Box>

            <Box>
                {group.children.map((child, index) =>
                    isFilterGroup(child) ? (
                        <FilterGroupComponent
                            key={child.id}
                            group={child}
                            onChange={newChild =>
                                handleChildChange(index, newChild)
                            }
                            onRemove={() => handleRemoveChild(index)}
                        />
                    ) : (
                        <FilterClauseComponent
                            key={child.id}
                            clause={child}
                            onChange={newChild =>
                                handleChildChange(index, newChild)
                            }
                            onRemove={() => handleRemoveChild(index)}
                        />
                    )
                )}
            </Box>

            <Box display="flex" gap={1} mt={1}>
                <Button
                    size="small"
                    startIcon={<AddIcon />}
                    onClick={handleAddClause}
                    aria-label={translate('filter_builder.add_clause')}
                >
                    {translate('filter_builder.add_clause')}
                </Button>
                <Button
                    size="small"
                    startIcon={<AddIcon />}
                    onClick={handleAddGroup}
                    aria-label={translate('filter_builder.add_group')}
                >
                    {translate('filter_builder.add_group')}
                </Button>
            </Box>
        </Card>
    );
};

export default FilterGroupComponent;
