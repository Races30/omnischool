import { Model, Query } from '@nozbe/watermelondb';
import { text, field, readonly, date, children } from '@nozbe/watermelondb/decorators';
import Grade from './Grade';
import Task from './Task';

export default class Subject extends Model {
    static table = 'subjects';
    static associations = {
        grades: { type: 'has_many', foreignKey: 'subject_id' },
        tasks: { type: 'has_many', foreignKey: 'subject_id' },
    } as const;

    @text('name') name!: string;
    @text('color') color!: string;
    @field('target_grade') targetGrade!: number;
    @field('difficulty_stars') difficultyStars!: number;
    @field('is_archived') isArchived!: boolean;

    @readonly @date('created_at') createdAt!: Date;

    @children('grades') grades!: Query<Grade>;
    @children('tasks') tasks!: Query<Task>;
}
