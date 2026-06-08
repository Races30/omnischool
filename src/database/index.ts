import { Database } from '@nozbe/watermelondb';
import SQLiteAdapter from '@nozbe/watermelondb/adapters/sqlite';

import schema from './schema';
import Grade from './models/Grade';
import Task from './models/Task';
import Subject from './models/Subject';

const adapter = new SQLiteAdapter({
    schema,
    // Nome del file database SQLite
    dbName: 'OmnischoolDB',
    // jsi è abilitato per performance migliori su Hermes/Expo
    jsi: true,
    onSetUpError: error => {
        console.error('WatermelonDB: Errore durante l\'inizializzazione del database', error);
    }
});

export const database = new Database({
    adapter,
    modelClasses: [Subject, Grade, Task],
});
