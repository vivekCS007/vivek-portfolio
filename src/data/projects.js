import { profile } from './profile.js'
const repo = (name) => profile.github + '/' + name

// Order controls the page, command palette and terminal. Leave "art" out for a simple text cover.
export const projects = [
  {
    id: 'skillsync',
    title: 'SkillSync AI',
    category: 'Semantic search',
    art: 'vector',
    source: 'https://github.com/Skill-Sync-MNNIT/skillsync-ai',
    live: 'https://skillsync-ai-mu.vercel.app',
    description:
      'SkillSync helps students, alumni and faculty at MNNIT find people by describing the work they’ve done. As the team’s AI engineer, I built the search, ranking and job moderation services.',
    tech: ['FastAPI', 'LangChain', 'Pinecone', 'Redis', 'Node.js'],
    details: [
      'I built a pipeline that splits PDF resumes into chunks, embeds them with Gemini and averages each resume’s vectors. Search combines a natural language query with filters like branch, year and CPI.',
      'I moved moderation to a BullMQ queue and added retries for API quota failures. Yugank led the team and built the accounts and resume backend. Full access is limited to the MNNIT community.',
    ],
    interactive: 'architecture',
    action: 'Explore architecture',
  },
  {
    id: 'gpt2',
    title: 'GPT-2 from scratch',
    category: 'Transformer notebook',
    art: 'model',
    source: repo('Tokenizer/blob/main/tokenizer.ipynb'),
    sourceLabel: 'Notebook',
    description:
      'Why did my 124M configuration produce 163M parameters? I implemented a GPT-2-style architecture in PyTorch and traced the difference to a shared weight matrix.',
    tech: ['Python', 'PyTorch', 'tiktoken', 'Jupyter'],
    details: [
      'I started with token IDs, added token and position embeddings, and built masked multi-head attention, layer normalization, GELU feed-forward layers and residual connections.',
      'The notebook runs a forward pass and counts parameters. It explores the architecture without training a language model.',
    ],
    interactive: 'transformer',
    action: 'Explore model',
  },
  {
    id: 'signivision',
    title: 'SigniVision',
    category: 'Computer vision',
    art: 'vision',
    source: 'https://github.com/XML-project-2k25/SigniVision',
    description:
      'SigniVision turns Indian Sign Language gestures into speech. I trained a detector on a custom dataset and connected it to a webcam so the browser can speak a recognized sign aloud.',
    tech: ['PyTorch', 'YOLOv5', 'OpenCV', 'FastAPI', 'React'],
    details: [
      'I curated the images and fine-tuned YOLOv5. The React client sends webcam frames to POST /predict/. My FastAPI backend preprocesses each image with OpenCV before detection. In my tests, inference took about 0.3 seconds per frame.',
      'A VITS model synthesizes a WAV file from the detected label. The API sends the audio back to the browser as Base64.',
    ],
  },
  {
    id: 'jarvis',
    title: 'Jarvis',
    category: 'Voice automation',
    art: 'sound',
    source: repo('Jarvis-Voice-Assistant'),
    description:
      'I built a Python desktop assistant that listens for “Jarvis” and handles 25+ voice commands, from opening websites to reading the latest headlines.',
    tech: ['Python', 'SpeechRecognition', 'Gemini', 'gTTS'],
    details: [
      'Known commands run directly in Python. Only open-ended questions go to Gemini. I connected gTTS and pygame to read the answer aloud.',
      'For a separate chat automation script, I used PyAutoGUI to select the conversation and checked the clipboard history to avoid answering the same message twice.',
    ],
  },
]
export const moreProjects = [
  {
    id: 'analyser',
    title: 'Resume Analyser',
    source: repo('Resume-Analyser'),
    description:
      'A Streamlit app that compares a resume with a job description and finds missing keywords. I packaged the PDF tools with Docker and set up Flake8 checks on Ubuntu runners.',
  },
  {
    id: 'club',
    title: 'Application Club website',
    source: repo('Application-Club-Website'),
    description:
      'I added the OPC leaderboard component and its route to the club’s site, then populated the leaderboard with competition results.',
  },
]
export const allProjects = [...projects, ...moreProjects]
export const commits = [
  ['e9cac4e', 'Implemented the GPT-2 model class', 'Tokenizer'],
  ['615f74f', 'Added Docker setup for Render', 'Resume-Analyser'],
  ['2cc3bce', 'Updated OPC leaderboard with actual data', 'Application-Club-Website'],
  ['8c0a6ec', 'Added the OPC leaderboard component and route', 'Application-Club-Website'],
].map(([hash, summary, repository]) => ({
  hash,
  summary,
  url: repo(repository + '/commit/' + hash),
}))
