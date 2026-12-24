// Card-sized copies of the full portraits in /teams
export const thumbSrc = (src) => src.replace('/teams/', '/teams/thumbs/');

// Core committee portraits cropped to 5:7 with every face at about the same size and height.
// A new member needs one too: face centred, about 40% down, and a fifth of the photo tall.
export const cardSrc = (src) => src.replace('/teams/CC/', '/teams/cards/');
