// In a real app, this would use the YouTube Data API v3
// For this demo, we'll return mock data based on keywords to simulate real behavior
// In production, you would use: https://www.googleapis.com/youtube/v3/search

export interface YouTubeVideo {
  id: string;
  title: string;
  thumbnail: string;
  description: string;
  channelTitle: string;
}

export async function searchVideos(query: string): Promise<YouTubeVideo[]> {
  if (!query) return [];
  try {
    const response = await fetch(`/api/youtube/search?q=${encodeURIComponent(query)}`);
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Search failed with status ${response.status}: ${errorText}`);
    }
    return await response.json();
  } catch (error) {
    console.error("YouTube Service error (Client):", error);
    // Silent fail for user, but logged for devs
    return [];
  }
}
