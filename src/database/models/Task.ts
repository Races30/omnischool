import { Model, Relation } from '@nozbe/watermelondb';
import { text, field, relation, date } from '@nozbe/watermelondb/decorators';
import Subject from './Subject';

export default class Task extends Model {
    static table = 'tasks';
    static associations = {
        subjects: { type: 'belongs_to', key: 'subject_id' },
    } as const;

    @text('title') title!: string;
    @field('subject_id') subjectId!: string;
    @date('start_time') startTime!: Date;
    @date('end_time') endTime!: Date;
    @field('is_completed') isCompleted!: boolean;

    @relation('subjects', 'subject_id') subject!: Relation<Subject>;
}

