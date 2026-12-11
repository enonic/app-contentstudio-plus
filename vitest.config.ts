import {defineConfig} from 'vitest/config';

export default defineConfig({
    test: {
        environment: 'node',
        include: ['src/main/resources/assets/js/**/*.test.ts'],
    },
});
