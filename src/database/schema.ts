import { appSchema, tableSchema } from '@nozbe/watermelondb';

export default appSchema({
    version: 1,
    tables: [
        tableSchema({
            name: 'subjects',
            columns: [
                { name: 'name', type: 'string' },
                { name: 'color', type: 'string' },
                { name: 'target_grade', type: 'number' },
                { name: 'difficulty_stars', type: 'number' },
                { name: 'is_archived', type: 'boolean' },
                { name: 'created_at', type: 'number' },
            ],
        }),
        tableSchema({
            name: 'grades',
            columns: [
                { name: 'subject_id', type: 'string', isIndexed: true },
                { name: 'value', type: 'number' },
                { name: 'is_ignored', type: 'boolean' },
                { name: 'created_at', type: 'number' },
            ],
        }),
        tableSchema({
            name: 'tasks',
            columns: [
                { name: 'title', type: 'string' },
                { name: 'subject_id', type: 'string', isIndexed: true },
                { name: 'start_time', type: 'number' },
                { name: 'end_time', type: 'number' },
                { name: 'is_completed', type: 'boolean' },
            ],
        }),
    ],
});



