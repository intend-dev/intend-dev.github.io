export const capstoneRepoBase = 'https://github.com/intend-dev/';
export const capstoneRepos = [
  'ai-programming-foundations-project',
  'Statistical-Analysis-with-Python',
  'applied-machine-learning-credit-card-default',
  'deep-learning-cat-and-dog-breed-classification',
  'conditional-dcgan-fashion-mnist',
  'triagemate-support-triage-agent',
] as const;

/**
 * Public MSc capstone repositories, recorded in `../tools-06-cv/record/CAREER.md`
 * (MSc capstone track). `satisfies` keeps this map in step with the list above:
 * adding a repository without a name is a type error, not an unlabelled chip.
 */
export const capstoneNames = {
  'ai-programming-foundations-project': 'AI Programming Foundations',
  'Statistical-Analysis-with-Python': 'Statistical Analysis in Python',
  'applied-machine-learning-credit-card-default': 'Applied Machine Learning',
  'deep-learning-cat-and-dog-breed-classification': 'Deep Learning Systems',
  'conditional-dcgan-fashion-mnist': 'Generative AI Applications',
  'triagemate-support-triage-agent': 'Agentic Workflows',
} satisfies Record<(typeof capstoneRepos)[number], string>;
