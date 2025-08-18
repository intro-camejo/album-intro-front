import axiosInstance from './axios';

export const getUserAlbum = async () => {
  try {
    const response = await axiosInstance.get('/users/album');
    return response.data;
  } catch (error) {
    console.error('Album API error:', error);
    throw error;
  }
};

export const getUnplacedStickers = async () => {
  try {
    const response = await axiosInstance.get('/users/unplaced-stickers');
    return response.data;
  } catch (error) {
    console.error('Unplaced stickers API error:', error);
    throw error;
  }
};

export const placeSticker = async (stickerId: number) => {
  try {
    const response = await axiosInstance.post(`/users/place-sticker/${stickerId}`);
    return response.data;
  } catch (error) {
    console.error('Place sticker API error:', error);
    throw error;
  }
};