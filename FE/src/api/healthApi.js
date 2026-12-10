import axiosClient from './axiosClient.js';

export async function getHealth() {
  const response = await axiosClient.get('/health');
  return response.data.data;
}
