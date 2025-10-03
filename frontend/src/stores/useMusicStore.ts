import { axiosInstance } from "@/lib/axios";
import type { Album, Song, Stats } from "@/types"; // 👈 correct Stats type

import toast from "react-hot-toast";
import { create } from "zustand";

interface MusicStore {
  songs: Song[];
  albums: Album[];
  isLoading: boolean;
  error: string | null;
  currentAlbum: Album | null;
  featuredSongs: Song[];
  madeForYouSongs: Song[];
  trendingSongs: Song[];
  stats: Stats;

  fetchAlbums: () => Promise<void>;
  fetchAlbumById: (id: string) => Promise<void>;
  fetchFeaturedSongs: () => Promise<void>;
  fetchMadeForYouSongs: () => Promise<void>;
  fetchTrendingSongs: () => Promise<void>;
  fetchStats: () => Promise<void>;
  fetchSongs: () => Promise<void>;
  deleteSong: (id: string) => Promise<void>;
  deleteAlbum: (id: string) => Promise<void>;
}

export const useMusicStore = create<MusicStore>((set) => ({
  songs: [],
  albums: [],
  isLoading: false,
  error: null,
  currentAlbum: null,
  featuredSongs: [],
  madeForYouSongs: [],
  trendingSongs: [],
  stats: {
    totalSongs: 0,
    totalAlbums: 0,
    totalUsers: 0,
    totalArtists: 0,
  },

  // 🧹 Delete Song
  deleteSong: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await axiosInstance.delete(`/admin/songs/${id}`);

      set((state) => ({
        songs: state.songs.filter((song) => song._id !== id),
      }));
      toast.success("Song deleted successfully");
    } catch (error: unknown) {
      console.error("Error in deleteSong", error);
      toast.error("Error deleting song");
    } finally {
      set({ isLoading: false });
    }
  },

  // 🧹 Delete Album
  deleteAlbum: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await axiosInstance.delete(`/admin/albums/${id}`);

      set((state) => ({
        albums: state.albums.filter((album) => album._id !== id),
        songs: state.songs.map((song) =>
          song.albumId === id ? { ...song, albumId: null } : song
        ),
      }));

      toast.success("Album deleted successfully");
    } catch (error: unknown) {
      if (error instanceof Error) {
        toast.error("Failed to delete album: " + error.message);
      } else {
        toast.error("Failed to delete album");
      }
    } finally {
      set({ isLoading: false });
    }
  },

  // 🎵 Fetch all songs
  fetchSongs: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await axiosInstance.get<Song[]>("/songs");
      set({ songs: response.data });
    } catch (error: unknown) {
      if (error instanceof Error) {
        set({ error: error.message });
      } else {
        set({ error: "Failed to fetch songs" });
      }
    } finally {
      set({ isLoading: false });
    }
  },

  // 📊 Fetch stats
  fetchStats: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await axiosInstance.get<Stats>("/stats");
      set({ stats: response.data });
    } catch (error: unknown) {
      if (error instanceof Error) {
        set({ error: error.message });
      } else {
        set({ error: "Failed to fetch stats" });
      }
    } finally {
      set({ isLoading: false });
    }
  },

  // 💿 Fetch all albums
  fetchAlbums: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await axiosInstance.get<Album[]>("/albums");
      set({ albums: response.data });
    } catch (error: unknown) {
      if (error instanceof Error) {
        set({ error: error.message });
      } else {
        set({ error: "Failed to fetch albums" });
      }
    } finally {
      set({ isLoading: false });
    }
  },

  // 💿 Fetch album by ID
  fetchAlbumById: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const response = await axiosInstance.get<Album>(`/albums/${id}`);
      set({ currentAlbum: response.data });
    } catch (error: unknown) {
      if (error instanceof Error) {
        set({ error: error.message });
      } else {
        set({ error: "Failed to fetch album" });
      }
    } finally {
      set({ isLoading: false });
    }
  },

  // 🌟 Featured songs
  fetchFeaturedSongs: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await axiosInstance.get<Song[]>("/songs/featured");
      set({ featuredSongs: response.data });
    } catch (error: unknown) {
      if (error instanceof Error) {
        set({ error: error.message });
      } else {
        set({ error: "Failed to fetch featured songs" });
      }
    } finally {
      set({ isLoading: false });
    }
  },

  // 🎧 Made for you
  fetchMadeForYouSongs: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await axiosInstance.get<Song[]>("/songs/made-for-you");
      set({ madeForYouSongs: response.data });
    } catch (error: unknown) {
      if (error instanceof Error) {
        set({ error: error.message });
      } else {
        set({ error: "Failed to fetch made-for-you songs" });
      }
    } finally {
      set({ isLoading: false });
    }
  },

  // 📈 Trending
  fetchTrendingSongs: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await axiosInstance.get<Song[]>("/songs/trending");
      set({ trendingSongs: response.data });
    } catch (error: unknown) {
      if (error instanceof Error) {
        set({ error: error.message });
      } else {
        set({ error: "Failed to fetch trending songs" });
      }
    } finally {
      set({ isLoading: false });
    }
  },
}));
 