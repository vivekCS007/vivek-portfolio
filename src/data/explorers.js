export const pipelines = [
  {
    title: 'Search',
    prompt: '“Find MCA students with a CPI above 8 who built a search engine.”',
    steps: [
      [
        'FastAPI',
        'Accept the question',
        'The search endpoint takes a sentence describing the candidate. It can contain both an academic requirement and a skill.',
      ],
      [
        'Filter extraction',
        'Separate hard constraints',
        'Llama extracts the academic filters. Here, the branch is MCA and the CPI must be above 8.',
      ],
      [
        'Query embedding',
        'Encode the work',
        'Gemini converts the search intent into a vector. Similar descriptions can match even when they use different words.',
      ],
      [
        'Pinecone',
        'Find candidates',
        'The vector search compares the query with resume vectors while applying the academic filters.',
      ],
      [
        'Ranking',
        'Sort by similarity',
        'Candidate records are ordered by semantic similarity. The strongest matches move on to the explanation stage.',
      ],
      [
        'Match explanations',
        'Explain the results',
        'Parallel language model calls explain why each candidate matches the request. The search results pair each candidate with the explanation.',
      ],
    ],
    fork: true,
  },
  {
    title: 'Indexing',
    prompt: 'A student uploads a new resume.',
    steps: [
      [
        'PDF processing',
        'Split the document',
        'The worker extracts the resume text and splits it into chunks that fit the embedding model.',
      ],
      [
        'Batch worker',
        'Schedule the work',
        'The scheduled worker picks up new resumes in batches. Processing happens outside the upload request.',
      ],
      [
        'Gemini',
        'Handle quota limits',
        'Each chunk becomes a vector. When a quota limit interrupts a request, retries wait progressively longer. Fallbacks handle failures in the AI services.',
      ],
      [
        'Mean pooling',
        'Represent one resume',
        'Averaging the vectors yields one searchable representation per candidate.',
      ],
      [
        'Pinecone',
        'Store the index',
        'The vector and academic metadata support similarity search and precise filters in the same query.',
      ],
    ],
  },
  {
    title: 'Moderation',
    prompt: 'A new job listing needs review.',
    steps: [
      [
        'Job submission',
        'Accept a listing',
        'The platform receives a job post. Its content needs review before the moderation decision is final.',
      ],
      [
        'BullMQ + Redis',
        'Separate the work',
        'A queue lets a background worker process the post without keeping the submission request open.',
      ],
      [
        'AI review',
        'Check the post',
        'A language model checks the content against the platform’s rules.',
      ],
      [
        'MongoDB',
        'Record the decision',
        'The worker updates moderation status. Repeated violations trigger escalating restrictions.',
      ],
      ['Email', 'Notify the author', 'The platform sends an alert when it applies a restriction.'],
    ],
  },
]
export const transformer = [
  [
    'Tokenization',
    'Every effort moves you',
    'The notebook uses the GPT-2 tokenizer to convert this phrase into four token IDs.',
    '6109   3626   6100   345',
  ],
  [
    'Embeddings',
    'Add position information',
    'Each token ID selects a 768-dimensional vector. The model adds a learned position vector so the order matters.',
    '4 tokens × 768 features',
  ],
  [
    'Masked attention',
    'Look back at earlier tokens',
    'Twelve heads process the sequence. The causal mask allows each token to attend to itself and earlier positions only.',
    '12 heads × 64 dimensions',
  ],
  [
    'Transformer blocks',
    'Refine each representation',
    'Each block combines attention and a GELU feed-forward network with layer normalization and residual connections.',
    '12 blocks · 768 → 3072 → 768',
  ],
  [
    'Output head',
    'Score possible next tokens',
    'The output head maps each position to a score for each vocabulary entry. Sharing this matrix with the token embedding table explains the difference in parameter counts.',
    '4 positions × 50,257 scores',
  ],
]
export const untied = 163009536
export const shared = 50257 * 768
