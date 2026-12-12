import axios from 'axios';

export class HttpClient {
  constructor(baseURL, { timeout = 8000 } = {}) {
    this.instance = axios.create({ baseURL, timeout });
    this.instance.interceptors.response.use(
      (response) => response,
      (error) => Promise.reject(HttpClient.normalize(error)),
    );
  }

  static normalize(error) {
    if (axios.isCancel(error) || error?.code === 'ERR_CANCELED') {
      const canceledError = new Error('Request canceled');
      canceledError.isCanceled = true;
      return canceledError;
    }
    if (error?.response) {
      return new Error(`Request failed with status ${error.response.status}`);
    }
    if (error?.code === 'ECONNABORTED') {
      return new Error('Request timed out. Please try again.');
    }
    return new Error('Network error. Make sure json-server is running on http://localhost:3001');
  }

  get(url, config) {
    return this.instance.get(url, config);
  }

  post(url, data, config) {
    return this.instance.post(url, data, config);
  }

  patch(url, data, config) {
    return this.instance.patch(url, data, config);
  }
}

export const http = new HttpClient('http://localhost:3001');
