import axios, { AxiosRequestConfig } from "axios";

interface FetchResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

function normalizeList<T>(data: any): T[] {
  if (Array.isArray(data)) return data as T[];
  if (data?.results) return data.results as T[];
  return data as T[];
}

export const axiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000",
});

export default class APIClient<T, C = any> {
  private endpoint: string;

  constructor(endpoint: string) {
    const [path, query] = endpoint.split("?");
    const normalizedPath = path.endsWith("/") ? path : `${path}/`;
    this.endpoint = query ? `${normalizedPath}?${query}` : normalizedPath;
  }

  getAll = async (config?: AxiosRequestConfig) => {
    const res = await axiosInstance.get<FetchResponse<T>>(this.endpoint, config);
    return normalizeList<T>(res.data);
  };

  get = (idOrSlug: string | number, config?: AxiosRequestConfig) =>
    axiosInstance.get<T>(`${this.endpoint}${idOrSlug}/`, config).then(res => res.data);

  post = (body: C, config?: AxiosRequestConfig) =>
    axiosInstance.post<T>(this.endpoint, body, config).then(res => res.data);
}
