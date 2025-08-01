const fs = require("fs");
const path = require("path");

function loadJSON(filename) {
    try {
        const filepath = path.join(__dirname, filename);
        const raw = fs.readFileSync(filepath, "utf-8");
        return JSON.parse(raw);
    } catch (error) {
        console.error(`Error reading or parsing ${filename}:`, error);
        return null;
    }
}

function decodeBaseToBigInt(valueStr, base) {
    const digits = "0123456789abcdef";
    let result = 0n;
    const bigIntBase = BigInt(base);

    for (const char of valueStr.toLowerCase()) {
        const digitValue = BigInt(digits.indexOf(char));
        if (digitValue === -1n) {
            throw new Error(`Invalid character '${char}' for base ${base}`);
        }
        result = result * bigIntBase + digitValue;
    }
    return result;
}

function getDecodedPoints(jsonData) {
    const result = [];
    for (const key in jsonData) {
        if (key === "keys") continue;

        const x = parseInt(key);
        const { base, value } = jsonData[key];
        const y = decodeBaseToBigInt(value, parseInt(base));
        result.push([x, y]);
    }
    return result;
}

function lagrangeInterpolationAt0_BigInt(points) {
    let finalResult = 0n;
    const n = points.length;

    for (let i = 0; i < n; i++) {
        const xi = BigInt(points[i][0]);
        const yi = points[i][1];

        let numerator = 1n;
        let denominator = 1n;

        for (let j = 0; j < n; j++) {
            if (i !== j) {
                const xj = BigInt(points[j][0]);
                numerator *= xj;
                denominator *= (xi - xj);
            }
        }

        const term = yi * numerator / denominator;
        finalResult += term;
    }

    return finalResult;
}

function run() {
    const testFiles = ["first.json", "second.json"];

    for (const file of testFiles) {
        console.log(`\nProcessing: ${file}`);
        const json = loadJSON(file);
        if (!json) continue;

        const k = json.keys.k;
        const allPoints = getDecodedPoints(json);

        const selectedPoints = allPoints.slice(0, k);
        console.log("Decoded Points:", selectedPoints);

        console.log(`Using first ${k} points...`);

        const secret = lagrangeInterpolationAt0_BigInt(selectedPoints);

        console.log(`🔐 Secret c (P(0)) = ${secret}`);
    }
}

run();
