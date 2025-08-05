// myModule.js
import fetch from 'node-fetch';

export async function fetchData(url, customFetch = fetch) {
  try {
    const response = await customFetch(url);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    throw error; // Пробрасываем ошибку дальше
  }
}
