import * as XLSX from 'xlsx';
import Papa from 'papaparse';

/**
 * Detects the data type of each column in the parsed dataset.
 * Categorizes columns as 'numeric' or 'categorical'.
 */
export const detectColumnTypes = (data) => {
  if (!data || data.length === 0) return [];

  const columns = Object.keys(data[0]);
  
  return columns.map(col => {
    let numericCount = 0;
    let nonNullCount = 0;
    
    // Scan up to 100 rows to determine column type
    const sampleSize = Math.min(data.length, 100);
    for (let i = 0; i < sampleSize; i++) {
      const val = data[i][col];
      if (val !== undefined && val !== null && val !== '') {
        nonNullCount++;
        // Check if value is numeric or can be cast to number
        if (!isNaN(Number(val)) && val !== true && val !== false) {
          numericCount++;
        }
      }
    }
    
    // If more than 80% of non-null values are numeric, classify as numeric
    const isNumeric = nonNullCount > 0 && (numericCount / nonNullCount) > 0.8;
    
    return {
      name: col,
      type: isNumeric ? 'numeric' : 'categorical'
    };
  });
};

/**
 * Calculates basic statistics for a numerical column.
 */
export const calculateStats = (data, columnName) => {
  if (!data || data.length === 0 || !columnName) return null;
  
  const values = data
    .map(row => Number(row[columnName]))
    .filter(val => !isNaN(val) && val !== null && val !== undefined);
    
  if (values.length === 0) return null;
  
  const sum = values.reduce((a, b) => a + b, 0);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const mean = sum / values.length;
  
  // Sorted values for median calculation
  const sorted = [...values].sort((a, b) => a - b);
  const median = sorted.length % 2 !== 0 
    ? sorted[Math.floor(sorted.length / 2)] 
    : (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2;
    
  // Standard Deviation
  const variance = values.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / values.length;
  const stdDev = Math.sqrt(variance);
  
  return {
    count: values.length,
    sum,
    min,
    max,
    mean: Number(mean.toFixed(2)),
    median: Number(median.toFixed(2)),
    stdDev: Number(stdDev.toFixed(2))
  };
};

/**
 * Generates automated Insights from the active dataset and active selections.
 */
export const generateInsights = (data, xAxis, yAxis, columns) => {
  if (!data || data.length === 0 || !xAxis || !yAxis) return [];
  
  const insights = [];
  const yStats = calculateStats(data, yAxis);
  
  if (!yStats) return [];
  
  // 1. Basic range insight
  insights.push({
    type: 'range',
    title: `${yAxis} Statistics`,
    content: `The average value of ${yAxis} is ${yStats.mean.toLocaleString()}, ranging from a minimum of ${yStats.min.toLocaleString()} to a maximum of ${yStats.max.toLocaleString()}.`
  });
  
  // 2. Highs and Lows
  // Find rows with min and max Y values
  const maxRow = data.reduce((max, row) => (Number(row[yAxis]) > Number(max[yAxis]) ? row : max), data[0]);
  const minRow = data.reduce((min, row) => (Number(row[yAxis]) < Number(min[yAxis]) ? row : min), data[0]);
  
  if (maxRow && minRow && maxRow[xAxis] !== undefined && minRow[xAxis] !== undefined) {
    insights.push({
      type: 'peak',
      title: `Peaks & Troughs`,
      content: `The highest value for ${yAxis} (${Number(maxRow[yAxis]).toLocaleString()}) is recorded when ${xAxis} is "${maxRow[xAxis]}". The lowest value (${Number(minRow[yAxis]).toLocaleString()}) is recorded when ${xAxis} is "${minRow[xAxis]}".`
    });
  }
  
  // 3. Simple correlation/trend if both are numeric
  const xCol = columns.find(c => c.name === xAxis);
  if (xCol && xCol.type === 'numeric') {
    // Calculate simple Pearson correlation coefficient
    const xValues = data.map(row => Number(row[xAxis])).filter(v => !isNaN(v));
    const yValues = data.map(row => Number(row[yAxis])).filter(v => !isNaN(v));
    const n = Math.min(xValues.length, yValues.length);
    
    if (n > 2) {
      let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0, sumYY = 0;
      for (let i = 0; i < n; i++) {
        sumX += xValues[i];
        sumY += yValues[i];
        sumXY += xValues[i] * yValues[i];
        sumXX += xValues[i] * xValues[i];
        sumYY += yValues[i] * yValues[i];
      }
      
      const num = (n * sumXY) - (sumX * sumY);
      const den = Math.sqrt(((n * sumXX) - (sumX * sumX)) * ((n * sumYY) - (sumY * sumY)));
      const r = den === 0 ? 0 : num / den;
      
      let strength = 'negligible';
      let direction = '';
      
      if (Math.abs(r) > 0.7) strength = 'strong';
      else if (Math.abs(r) > 0.4) strength = 'moderate';
      else if (Math.abs(r) > 0.1) strength = 'weak';
      
      if (r > 0.1) direction = 'positive';
      else if (r < -0.1) direction = 'negative';
      
      if (strength !== 'negligible') {
        insights.push({
          type: 'correlation',
          title: `Statistical Trend`,
          content: `There is a ${strength} ${direction} correlation (r = ${r.toFixed(2)}) between ${xAxis} and ${yAxis}, indicating that as ${xAxis} ${direction === 'positive' ? 'increases' : 'decreases'}, ${yAxis} generally tends to ${direction === 'positive' ? 'increase' : 'decrease'}.`
        });
      } else {
        insights.push({
          type: 'correlation',
          title: `Statistical Trend`,
          content: `The correlation between ${xAxis} and ${yAxis} is negligible (r = ${r.toFixed(2)}), suggesting that variations in ${xAxis} do not linearly affect ${yAxis}.`
        });
      }
    }
  } else {
    // Categorical aggregation insights
    // Group by X and find category average
    const groups = {};
    data.forEach(row => {
      const category = row[xAxis];
      const val = Number(row[yAxis]);
      if (category !== undefined && category !== null && category !== '' && !isNaN(val)) {
        if (!groups[category]) {
          groups[category] = { sum: 0, count: 0 };
        }
        groups[category].sum += val;
        groups[category].count += 1;
      }
    });
    
    const averages = Object.keys(groups).map(cat => ({
      category: cat,
      avg: groups[cat].sum / groups[cat].count
    })).sort((a, b) => b.avg - a.avg);
    
    if (averages.length > 1) {
      const topCat = averages[0];
      const botCat = averages[averages.length - 1];
      insights.push({
        type: 'categorical',
        title: `Category Analysis`,
        content: `Aggregating ${yAxis} by ${xAxis} reveals that "${topCat.category}" has the highest average value of ${topCat.avg.toFixed(2)}. Meanwhile, "${botCat.category}" has the lowest average of ${botCat.avg.toFixed(2)}.`
      });
    }
  }
  
  return insights;
};

/**
 * Parses an Excel (.xlsx/.xls) or CSV file.
 * Returns { data, columns, error }
 */
export const parseFile = (file) => {
  return new Promise((resolve) => {
    const extension = file.name.split('.').pop().toLowerCase();
    
    if (extension === 'csv' || extension === 'tsv') {
      Papa.parse(file, {
        header: true,
        dynamicTyping: true,
        skipEmptyLines: 'greedy',
        complete: (results) => {
          if (results.errors && results.errors.length > 0 && results.data.length === 0) {
            resolve({ error: results.errors[0].message });
          } else if (results.data.length === 0) {
            resolve({ error: 'The uploaded file is empty.' });
          } else {
            // Clean up any empty columns or keys
            const cleanedData = results.data.map(row => {
              const cleanedRow = {};
              Object.keys(row).forEach(key => {
                if (key !== '' && key !== null && key !== undefined) {
                  cleanedRow[key] = row[key];
                }
              });
              return cleanedRow;
            });
            const cols = detectColumnTypes(cleanedData);
            resolve({ data: cleanedData, columns: cols });
          }
        },
        error: (err) => {
          resolve({ error: err.message || 'Error parsing CSV file.' });
        }
      });
    } else if (extension === 'xlsx' || extension === 'xls') {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        try {
          const ab = e.target.result;
          const workbook = XLSX.read(ab, { type: 'array' });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          
          // Parse with raw = false to let SheetJS format values, but it's better to read raw and clean up
          const rawData = XLSX.utils.sheet_to_json(worksheet, { defval: null });
          
          if (rawData.length === 0) {
            resolve({ error: 'The uploaded Excel spreadsheet is empty.' });
            return;
          }
          
          // Clean up row keys and parse numeric types
          const cleanedData = rawData.map(row => {
            const cleanedRow = {};
            Object.keys(row).forEach(key => {
              if (key !== '' && key !== null && key !== undefined) {
                let val = row[key];
                // Try converting numbers
                if (val !== null && val !== '' && !isNaN(Number(val)) && val !== true && val !== false) {
                  val = Number(val);
                }
                cleanedRow[key] = val;
              }
            });
            return cleanedRow;
          });
          
          const cols = detectColumnTypes(cleanedData);
          resolve({ data: cleanedData, columns: cols });
        } catch (err) {
          resolve({ error: err.message || 'Error parsing Excel sheet. Please ensure it is a valid spreadsheet file.' });
        }
      };
      
      reader.onerror = () => {
        resolve({ error: 'File reading failed.' });
      };
      
      reader.readAsArrayBuffer(file);
    } else {
      resolve({ error: `Unsupported file format (.${extension}). Please upload an Excel (.xlsx/.xls) or CSV file.` });
    }
  });
};
