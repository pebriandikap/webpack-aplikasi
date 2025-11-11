    import StoryDB from './db.js';
    import { getStoriesWithLocation } from './api.js';

    export const StoryRepository = {
    async getStories() {
        try {
        const stories = await getStoriesWithLocation();
        if (stories.length > 0) {
            // Simpan hasil terbaru ke IndexedDB
            const db = await StoryDB;
            await db.clear();
            stories.forEach((story) => db.put(story));
        }
        return stories;
        } catch (error) {
        console.warn('⚠️ Offline mode, ambil data dari IndexedDB:', error);
        return StoryDB.getAll();
        }
    },
    };
