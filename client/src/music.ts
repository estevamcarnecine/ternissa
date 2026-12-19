// The background music: a YouTube live stream shown in a small box.
// The server tells us which video to play (see server/src/music.ts).
//
// YouTube's rules: we may not copy the audio, only use YouTube's own player,
// and the player must stay visible (at least 200 x 200 pixels). So the box
// only exists while the music is on: turning it off removes the player.
// Turning it on again rejoins the live stream at "now".

// The address of YouTube's player for this video, starting right away.
export function musicEmbedUrl(videoId: string): string {
  return `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?autoplay=1`;
}

// Make the player box. Browsers only allow sound after a click,
// so call this from the Music button's click.
export function createMusicPlayer(videoId: string): HTMLIFrameElement {
  const frame = document.createElement("iframe");
  frame.id = "music-player";
  frame.src = musicEmbedUrl(videoId);
  frame.title = "Music";
  frame.allow = "autoplay; encrypted-media";
  frame.referrerPolicy = "strict-origin-when-cross-origin"; // YouTube needs to know which site shows it
  return frame;
}
