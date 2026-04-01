import fakeRestProvider from 'ra-data-fakerest';
import { DataProvider, withLifecycleCallbacks, HttpError } from 'react-admin';
import get from 'lodash/get.js';
import addUploadFeature from './addUploadFeature';
import { queryClient } from './queryClient';
import data from './data';

const defaultDataProvider = fakeRestProvider(data, true, 300);

const dataProvider = withLifecycleCallbacks(defaultDataProvider, [
    {
        resource: 'posts',
        beforeDelete: async ({ id }, dp) => {
            // delete related comments
            const { data: comments } = await dp.getList('comments', {
                filter: { post_id: id },
                pagination: { page: 1, perPage: 100 },
                sort: { field: 'id', order: 'DESC' },
            });
            await dp.deleteMany('comments', {
                ids: comments.map(comment => comment.id),
            });
            // The queryClient would be unaware of the deleted comments without this.
            queryClient.invalidateQueries({ queryKey: ['comments'] });
            return { id };
        },
    },
]);

const addTagsSearchSupport = (dataProvider: DataProvider) => ({
    ...dataProvider,
    getList: (resource, params) => {
        if (resource === 'comments') {
            // partial pagination
            return dataProvider
                .getList(resource, params)
                .then(({ data, total, meta }) => ({
                    data,
                    pageInfo: {
                        hasNextPage:
                            params.pagination.perPage * params.pagination.page <
                            (total || 0),
                        hasPreviousPage: params.pagination.page > 1,
                    },
                    meta,
                }));
        }
        if (resource === 'tags') {
            const matchSearchFilter = Object.keys(params.filter).find(key =>
                key.endsWith('_q')
            );
            if (matchSearchFilter) {
                const searchRegExp = new RegExp(
                    params.filter[matchSearchFilter],
                    'i'
                );

                return dataProvider.getList(resource, {
                    ...params,
                    filter: item => {
                        const matchPublished =
                            item.published == params.filter.published; // eslint-disable-line eqeqeq

                        const fieldName = matchSearchFilter.replace(
                            /(_q)$/,
                            ''
                        );
                        return (
                            matchPublished &&
                            get(item, fieldName).match(searchRegExp) !== null
                        );
                    },
                });
            }
        }

        return dataProvider.getList(resource, params);
    },
});

const addAdvancedSearchSupport = (dataProvider: DataProvider) => ({
    ...dataProvider,
    getList: (resource, params) => {
        if (resource === 'posts' && params.filter && params.filter._advanced) {
            const { _advanced, ...restFilter } = params.filter;

            return dataProvider.getList(resource, {
                ...params,
                filter: (item: any) => {
                    for (const key in restFilter) {
                        const filterVal = restFilter[key];
                        if (key === 'q') {
                            const searchString = String(filterVal).toLowerCase();
                            const matchesQ = Object.keys(item).some(itemKey => {
                                const val = item[itemKey];
                                return val != null && String(val).toLowerCase().includes(searchString);
                            });
                            if (!matchesQ) return false;
                        } else {
                            const itemVal = item[key];
                            if (typeof filterVal === 'string' && typeof itemVal === 'string') {
                                if (!itemVal.toLowerCase().includes(filterVal.toLowerCase())) return false;
                            } else {
                                if (itemVal != filterVal) return false; // eslint-disable-line eqeqeq
                            }
                        }
                    }

                    if (_advanced && _advanced.clauses && _advanced.clauses.length > 0) {
                        const results = _advanced.clauses.map((clause: any) => {
                            const itemVal = item[clause.field];
                            const val = clause.value;
                            switch (clause.operator) {
                                case 'equals':
                                    return String(itemVal) === String(val); // eslint-disable-line eqeqeq
                                case 'contains':
                                    return itemVal != null && String(itemVal).toLowerCase().includes(String(val).toLowerCase());
                                case 'range':
                                    if (Array.isArray(val)) {
                                        let minMatch = true;
                                        let maxMatch = true;
                                        if (val[0] !== '' && val[0] != null) {
                                            if (typeof itemVal === 'string' && clause.field === 'published_at') {
                                                minMatch = new Date(itemVal) >= new Date(val[0]);
                                            } else {
                                                minMatch = Number(itemVal) >= Number(val[0]);
                                            }
                                        }
                                        if (val[1] !== '' && val[1] != null) {
                                            if (typeof itemVal === 'string' && clause.field === 'published_at') {
                                                maxMatch = new Date(itemVal) <= new Date(val[1]);
                                            } else {
                                                maxMatch = Number(itemVal) <= Number(val[1]);
                                            }
                                        }
                                        return minMatch && maxMatch;
                                    }
                                    return true;
                                default:
                                    return true;
                            }
                        });

                        if (_advanced.logicalOperator === 'OR') {
                            if (!results.some((r: boolean) => r)) return false;
                        } else {
                            if (!results.every((r: boolean) => r)) return false;
                        }
                    }

                    return true;
                },
            });
        }
        return dataProvider.getList(resource, params);
    },
});

const uploadCapableDataProvider = addUploadFeature(
    addAdvancedSearchSupport(addTagsSearchSupport(dataProvider))
);

const sometimesFailsDataProvider = new Proxy(uploadCapableDataProvider, {
    get: (target, name) => (resource, params) => {
        if (typeof name === 'symbol' || name === 'then') {
            return;
        }
        // set session_ended=true in localStorage to trigger an API auth error
        if (localStorage.getItem('session_ended')) {
            const error = new Error('Session ended') as ResponseError;
            error.status = 403;
            return Promise.reject(error);
        }
        // add rejection by type or resource here for tests, e.g.
        // if (name === 'delete' && resource === 'posts') {
        //     return Promise.reject(new Error('deletion error'));
        // }
        if (
            resource === 'posts' &&
            params.data &&
            params.data.title === 'f00bar'
        ) {
            return Promise.reject(
                new HttpError('The form is invalid', 400, {
                    errors: {
                        title: 'this title cannot be used',
                    },
                })
            );
        }
        return uploadCapableDataProvider[name](resource, params);
    },
});

interface ResponseError extends Error {
    status?: number;
}

export default sometimesFailsDataProvider;
