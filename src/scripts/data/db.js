    import { openDB } from 'idb';

    const DB_NAME = 'story-app-db';
    const DB_VERSION = 1;
    const STORE_NAME = 'stories';

    export const dbPromise = openDB(DB_NAME, DB_VERSION, {
    upgrade(database) {
        if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
    },
    });

    const StoryDB = {
    async getAll() {
        return (await dbPromise).getAll(STORE_NAME);
    },
    async put(story) {
        return (await dbPromise).put(STORE_NAME, story);
    },
    async delete(id) {
        return (await dbPromise).delete(STORE_NAME, id);
    },
    async clear() {
        return (await dbPromise).clear(STORE_NAME);
    },
    };

    export default StoryDB;
