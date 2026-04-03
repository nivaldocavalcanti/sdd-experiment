import * as React from 'react';
import {
    List,
    ListItem,
    ListItemText,
    ListItemSecondaryAction,
    IconButton,
    Typography,
    Divider,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import { useTranslate } from 'react-admin';
import { FilterConfiguration } from './types';

interface SavedFilterListProps {
    filters: FilterConfiguration[];
    onSelect: (filter: FilterConfiguration) => void;
    onDelete: (index: number) => void;
}

const SavedFilterList = ({
    filters,
    onSelect,
    onDelete,
}: SavedFilterListProps) => {
    const translate = useTranslate();

    if (filters.length === 0) return null;

    return (
        <List
            subheader={
                <Typography variant="h6" sx={{ px: 2, py: 1 }}>
                    {translate('filter_builder.saved_filters')}
                </Typography>
            }
        >
            <Divider />
            {filters.map((filter, index) => (
                <ListItem
                    key={index}
                    button
                    onClick={() => onSelect(filter)}
                >
                    <ListItemText primary={filter.name} />
                    <ListItemSecondaryAction>
                        <IconButton
                            edge="end"
                            onClick={() => onDelete(index)}
                            size="small"
                        >
                            <DeleteIcon fontSize="small" />
                        </IconButton>
                    </ListItemSecondaryAction>
                </ListItem>
            ))}
        </List>
    );
};

export default SavedFilterList;
