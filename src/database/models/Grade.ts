import { Model, Relation } from '@nozbe/watermelondb';
import { field, readonly, date, relation } from '@nozbe/watermelondb/decorators';
import Subject from './Subject';

export default class Grade extends Model {
    static table = 'grades';
    static associations = {
        subjects: { type: 'belongs_to', key: 'subject_id' },
    } as const;

    @field('subject_id') subjectId!: string;
    @field('value') value!: number;
    @field('is_ignored') isIgnored!: boolean;

    @readonly @date('created_at') createdAt!: Date;

    @relation('subjects', 'subject_id') subject!: Relation<Subject>;
}
