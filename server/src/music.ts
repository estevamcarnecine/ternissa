// The background music: one YouTube live stream that everyone listens to.
// A live stream is the same moment for every viewer, so all players hear
// the same song at the same time without the server keeping a clock.
//
// To change the music, put another video id here. The id is the part after
// "watch?v=" in a YouTube link: youtube.com/watch?v=rFZHOHl-L8A -> "rFZHOHl-L8A".
// The video must allow being shown on other websites.

// "lofi hip hop radio - beats to relax/study to" by Lofi Girl
export const MUSIC_VIDEO_ID = "rFZHOHl-L8A";

// YouTube video ids are 11 letters, digits, "-" or "_".
export function isYouTubeVideoId(id: string): boolean {
  return /^[A-Za-z0-9_-]{11}$/.test(id);
}
