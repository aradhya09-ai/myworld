const TIERS = {
  quiz: [
    {
      min: 90,
      headline: 'Certified expert behaviour 💗',
      subline: 'You know me embarrassingly well. Are you sure you are not secretly me?',
    },
    {
      min: 70,
      headline: 'Almost dangerously close 🎀',
      subline: 'A couple of tiny gaps, but all the important things about me are safely in your head.',
    },
    {
      min: 40,
      headline: 'A very cute work in progress 🌷',
      subline: 'You know the vibe — now let me fill you in on the lore. Text me and ask everything.',
    },
    {
      min: 0,
      headline: 'Well… you tried, and I love that 🥺',
      subline: 'Official permission granted to call me and interview me for an hour.',
    },
  ],
  thisorthat: [
    {
      min: 90,
      headline: 'You share my entire brain 💞',
      subline: 'Almost every preference matched. That is frankly a little romantic.',
    },
    {
      min: 70,
      headline: 'Certified preference whisperer 🍓',
      subline: 'You read me like a favourite book with a pink bookmark.',
    },
    {
      min: 40,
      headline: 'Half my heart, half mystery 🌸',
      subline: 'Some picks were spot on, some were… a fun twist. Very you of you.',
    },
    {
      min: 0,
      headline: 'Opposites attract, right? 🩷',
      subline: 'Our tastes are wildly different and honestly that makes for great arguments.',
    },
  ],
  truthdare: [
    {
      min: 90,
      headline: 'Absolute chaos survivor 🔥',
      subline: 'You did almost everything I threw at you. Respect, and slight fear.',
    },
    {
      min: 60,
      headline: 'Brave little sweetheart 💗',
      subline: 'You showed up, you played along, and that is the whole point of this game.',
    },
    {
      min: 30,
      headline: 'Cautiously adventurous 🎲',
      subline: 'Half brave, half shy — honestly the most relatable combination.',
    },
    {
      min: 0,
      headline: 'You survived… barely 🌷',
      subline: 'The skips were loud, but at least you opened the game. That counts.',
    },
  ],
  personality: [
    {
      min: 85,
      headline: 'You actually get me 🧸',
      subline: 'You read my soft chaos like a tiny pink manual. I feel extremely seen.',
    },
    {
      min: 60,
      headline: 'Very close to my heart 💗',
      subline: 'You understand most of me — the rest is just plot twists to discover over chai.',
    },
    {
      min: 35,
      headline: 'Still discovering me 🌸',
      subline: 'Some guesses were gorgeous, some were brave. Let me tell you the real answers.',
    },
    {
      min: 0,
      headline: 'Time for a very long conversation ☕',
      subline: 'Consider the reveal below your official study material.',
    },
  ],
};

export function gameFeedback(gameId, percentage) {
  const tiers = TIERS[gameId] || TIERS.quiz;
  const tier = tiers.find((item) => percentage >= item.min) || tiers[tiers.length - 1];
  return { headline: tier.headline, subline: tier.subline };
}
