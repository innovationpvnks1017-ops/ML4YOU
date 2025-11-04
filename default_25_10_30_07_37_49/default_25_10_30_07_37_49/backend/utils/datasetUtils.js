import fs from "fs/promises";
import csvParser from "csv-parser";

export async function parseCSVAndDetectFeatures(filePath) {
  return new Promise(async (resolve, reject) => {
    try {
      const rows = [];
      const headers = new Set();

      const stream = (await import("fs")).createReadStream(filePath).pipe(csvParser());

      stream.on("data", (data) => {
        rows.push(data);
        Object.keys(data).forEach(h => headers.add(h));
      });

      stream.on("end", () => {
        if (rows.length === 0) {
          return reject(new Error("CSV file is empty"));
        }

        const headerList = Array.from(headers);

        // Heuristic: target column is categorical with low number of unique values, features are others
        const columnValues = {};
        for (const header of headerList) {
          columnValues[header] = new Set();
        }
        for (const row of rows) {
          for (const header of headerList) {
            columnValues[header].add(row[header]);
          }
        }

        // Find the column with fewest unique values (excluding columns with 1 unique value)
        let targetColumn = null;
        let minUnique = Number.MAX_SAFE_INTEGER;
        for (const header of headerList) {
          const uniqueCount = columnValues[header].size;
          if (uniqueCount > 1 && uniqueCount < minUnique) {
            minUnique = uniqueCount;
            targetColumn = header;
          }
        }
        // Features are all except target
        const features = headerList.filter(h => h !== targetColumn);

        resolve({
          features,
          targetColumn: targetColumn || "",
          rowCount: rows.length
        });
      });

      stream.on("error", (err) => {
        reject(err);
      });
    } catch (err) {
      reject(err);
    }
  });
}
