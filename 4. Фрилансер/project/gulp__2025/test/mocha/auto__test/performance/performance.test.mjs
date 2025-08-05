import { assert } from 'chai';
import { performance } from 'perf_hooks';
import fs from 'fs/promises';
import { processData } from './processData.js';
import { fetchDataFromApi } from './fetchDataFromApi.js';

describe('Performance Tests', () => {
    it('should measure performance of file reading', async () => {
        const filePath = 'largeFile.txt';
        const fileSizeMB = 10;
        const thresholdMs = 100;
        const numberOfRuns = 5;

        const buffer = Buffer.alloc(fileSizeMB * 1024 * 1024, 'a');
        await fs.writeFile(filePath, buffer);

        let totalTime = 0;

        for (let i = 0; i < numberOfRuns; i++) {
            const startTime = performance.now();
            await fs.readFile(filePath);
            const endTime = performance.now();
            totalTime += (endTime - startTime);
        }

        const averageTime = totalTime / numberOfRuns;
        console.log(`Average time to read ${fileSizeMB}MB file: ${averageTime.toFixed(2)}ms`);

        assert.isBelow(averageTime, thresholdMs, `Reading file should take less than ${thresholdMs}ms`);

        await fs.unlink(filePath);
    });

    it('should measure performance of function execution', () => {
        const dataSize = 100000;
        const thresholdMs = 50;
        const numberOfRuns = 5;

        const data = Array.from({ length: dataSize }, (_, i) => i);

        let totalTime = 0;

        for (let i = 0; i < numberOfRuns; i++) {
            const startTime = performance.now();
            processData(data);
            const endTime = performance.now();
            totalTime += (endTime - startTime);
        }

        const averageTime = totalTime / numberOfRuns;
        console.log(`Average time to process data with ${dataSize} elements: ${averageTime.toFixed(2)}ms`);

        assert.isBelow(averageTime, thresholdMs, `Processing data should take less than ${thresholdMs}ms`);
    });

    it('should measure performance of API call', async function() {
        this.timeout(5000);

        const apiUrl = 'https://rickandmortyapi.com/api/character';
        const thresholdMs = 500;
        const numberOfRuns = 5;

        let totalTime = 0;

        for (let i = 0; i < numberOfRuns; i++) {
            const startTime = performance.now();
            await fetchDataFromApi(apiUrl);
            const endTime = performance.now();
            totalTime += (endTime - startTime);
        }

        const averageTime = totalTime / numberOfRuns;
        console.log(`Average time to fetch data from API: ${averageTime.toFixed(2)}ms`);

        assert.isBelow(averageTime, thresholdMs, `Fetching data from API should take less than ${thresholdMs}ms`);
    });
});