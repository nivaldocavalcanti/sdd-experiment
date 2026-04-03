import * as React from 'react';
import {
    Box,
    Select,
    MenuItem,
    TextField,
    IconButton,
    FormControl,
    InputLabel,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import { useTranslate } from 'react-admin';
import { FilterClause, FilterField, FilterOperator } from './types';

interface FilterClauseProps {
    clause: FilterClause;
    onChange: (clause: FilterClause) => void;
    onRemove: () => void;
}

const FilterClauseComponent = ({
    clause,
    onChange,
    onRemove,
}: FilterClauseProps) => {
    const translate = useTranslate();

    const handleChangeField = (e: any) => {
        onChange({ ...clause, field: e.target.value as FilterField });
    };

    const handleChangeOperator = (e: any) => {
        onChange({ ...clause, operator: e.target.value as FilterOperator });
    };

    const handleChangeValue = (e: any) => {
        onChange({ ...clause, value: e.target.value });
    };

    return (
        <Box display="flex" alignItems="center" gap={1} mb={1}>
            <FormControl size="small" sx={{ minWidth: 150 }}>
                <InputLabel>{translate('filter_builder.fields.field')}</InputLabel>
                <Select
                    value={clause.field}
                    onChange={handleChangeField}
                    label={translate('filter_builder.fields.field')}
                >
                    <MenuItem value="status">
                        {translate('filter_builder.fields.status')}
                    </MenuItem>
                    <MenuItem value="published_at">
                        {translate('filter_builder.fields.published_at')}
                    </MenuItem>
                    <MenuItem value="title">
                        {translate('filter_builder.fields.title')}
                    </MenuItem>
                    <MenuItem value="views">
                        {translate('filter_builder.fields.views')}
                    </MenuItem>
                </Select>
            </FormControl>

            <FormControl size="small" sx={{ minWidth: 150 }}>
                <InputLabel>
                    {translate('filter_builder.fields.operator')}
                </InputLabel>
                <Select
                    value={clause.operator}
                    onChange={handleChangeOperator}
                    label={translate('filter_builder.fields.operator')}
                >
                    <MenuItem value="equals">
                        {translate('filter_builder.operators.equals')}
                    </MenuItem>
                    <MenuItem value="contains">
                        {translate('filter_builder.operators.contains')}
                    </MenuItem>
                    <MenuItem value="greater_than">
                        {translate('filter_builder.operators.greater_than')}
                    </MenuItem>
                    <MenuItem value="less_than">
                        {translate('filter_builder.operators.less_than')}
                    </MenuItem>
                    <MenuItem value="range">
                        {translate('filter_builder.operators.range')}
                    </MenuItem>
                </Select>
            </FormControl>

            {clause.operator === 'range' ? (
                <Box display="flex" gap={1}>
                    <TextField
                        size="small"
                        label="Min"
                        value={clause.value?.[0] || ''}
                        onChange={e =>
                            onChange({
                                ...clause,
                                value: [e.target.value, clause.value?.[1]],
                            })
                        }
                    />
                    <TextField
                        size="small"
                        label="Max"
                        value={clause.value?.[1] || ''}
                        onChange={e =>
                            onChange({
                                ...clause,
                                value: [clause.value?.[0], e.target.value],
                            })
                        }
                    />
                </Box>
            ) : (
                <TextField
                    size="small"
                    label={translate('filter_builder.fields.value')}
                    value={clause.value || ''}
                    onChange={handleChangeValue}
                />
            )}

            <IconButton
                onClick={onRemove}
                color="error"
                size="small"
                aria-label={translate('ra.action.remove')}
            >
                <DeleteIcon fontSize="small" />
            </IconButton>
        </Box>
    );
};

export default FilterClauseComponent;
