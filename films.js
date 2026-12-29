// Every film on the site lives in this list, in the order it appears.
//
// id      names the film's files: preview/<id>.mp4 (short silent loop),
//         poster/<id>.webp (first image) and video/<id>.mp4 (full film with sound).
//         It is also the film's own link, e.g. donchevan.com/#coach
// size    width and height of the film
// full    true once video/<id>.mp4 is there, so a click plays it with sound.
//         Until then a click opens the link in "watch".
const FILMS = [
  { id: 'smart-strategies', title: 'Smart Strategies', note: 'Alliance', group: 'launch', size: [1920, 1080], full: true },
  { id: 'cloud9', title: 'Cloud9', note: 'Alliance', group: 'launch', size: [1920, 1080], full: true },
  { id: 'rain-or-shine', title: 'Dance Water', note: 'Rain or Shine', group: 'brand', size: [1440, 1092], full: true },
  { id: 'made-for-movers', title: 'Dance Water', note: 'Made for Movers', group: 'brand', size: [1920, 1080], full: true },
  { id: 'coach', title: 'Coach', note: 'A Story Worth Wearing, spec ad', group: 'brand', size: [4, 3], full: true },
  { id: 'mvst', title: 'MVST', note: 'Luggage campaign', group: 'brand', size: [4, 3], full: true },
  { id: 'message-in-a-bottle', title: 'Dance Water', note: 'Message in a Bottle', group: 'brand', size: [1438, 1080], full: true },
  { id: 'skratch', title: 'Skratch.to', note: 'Skateboard campaign', group: 'brand', size: [16, 9], full: true },
  { id: 'onyx', title: 'Onyx Apparel', note: 'Giovanna Ramos', group: 'brand', size: [4, 3], full: true },
];
