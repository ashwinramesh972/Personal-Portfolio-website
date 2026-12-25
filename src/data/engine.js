// Text for the hero's engine and for the request that travels down the page.
export const engine = {
  prompt: 'Start the engine to see my client work',
  // What the engine does with each request, in order. One gear lights up per step.
  stages: ['Finding the route', 'Checking who’s asking', 'Applying the rules', 'Reading the data'],
  link: 'See this work',
  back: 'Back',
}

export const trip = {
  title: 'Your request is back.',
  // Filled in with the visitor's real time on the page and the real number of items above.
  text: ({ time, jobs, clients, projects }) =>
    `It left ${time} ago and passed through ${jobs} jobs, ${clients} client systems and ${projects} projects.`,
  again: 'Send another',
}
