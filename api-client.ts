// API client for Airball backend
const API_BASE_URL = process.env.NEXT_PUBLIC_AIRBALL_API_BASE || 'http://localhost:3001/api'

export interface Lecture {
  id: string
  title: string
  sourceType: string
  sourceUrl?: string
  duration?: number
  capturedOn?: string
  status?: string
  lectureRef?: string
}

export interface TranscriptChunk {
  id: string
  lectureRef: string
  start_s: number
  end_s: number
  content: string
  status?: string
}

export interface Note {
  id: string
  lectureRef: string
  summary: string
  content: string
  start_s?: number
  end_s?: number
  status?: string
}

export interface ChatMessage {
  id: string
  lectureRef: string
  question: string
  answer: string
  start_s?: number
  end_s?: number
  status?: string
}

// Generic API request function
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`

  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  }

  try {
    const response = await fetch(url, config)

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status} ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('API request error:', error)
    throw error
  }
}

// Lecture API functions
export const lecturesApi = {
  // Get all lectures with optional filtering
  getAll: (params?: { status?: string; search?: string; limit?: number; cursor?: string }) => {
    const searchParams = new URLSearchParams()
    if (params?.status) searchParams.append('status', params.status)
    if (params?.search) searchParams.append('search', params.search)
    if (params?.limit) searchParams.append('limit', params.limit.toString())
    if (params?.cursor) searchParams.append('cursor', params.cursor)

    const queryString = searchParams.toString()
    return apiRequest<{ results: Lecture[]; has_more: boolean; next_cursor?: string }>(
      `/lectures${queryString ? `?${queryString}` : ''}`
    )
  },

  // Get a single lecture by ID
  getById: (id: string) =>
    apiRequest<Lecture>(`/lectures/${id}`),

  // Create a new lecture
  create: (lecture: Omit<Lecture, 'id'>) =>
    apiRequest<Lecture>('/lectures', {
      method: 'POST',
      body: JSON.stringify(lecture),
    }),

  // Update a lecture
  update: (id: string, updates: Partial<Lecture>) =>
    apiRequest<Lecture>(`/lectures/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    }),
}

// Transcript API functions
export const transcriptsApi = {
  // Get transcripts for a lecture
  getByLecture: (lectureRef: string) =>
    apiRequest<{ results: TranscriptChunk[] }>(`/transcripts?lectureRef=${encodeURIComponent(lectureRef)}`),

  // Create a new transcript chunk
  create: (transcript: Omit<TranscriptChunk, 'id'>) =>
    apiRequest<TranscriptChunk>('/transcripts', {
      method: 'POST',
      body: JSON.stringify(transcript),
    }),

  // Update a transcript chunk
  update: (id: string, updates: Partial<TranscriptChunk>) =>
    apiRequest<TranscriptChunk>(`/transcripts/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    }),

  // Create multiple transcript chunks in batch
  createBatch: (transcripts: Omit<TranscriptChunk, 'id'>[]) =>
    Promise.all(transcripts.map(transcript => transcriptsApi.create(transcript))),
}

// Notes API functions
export const notesApi = {
  // Get notes for a lecture
  getByLecture: (lectureRef: string) =>
    apiRequest<{ results: Note[] }>(`/notes?lectureRef=${encodeURIComponent(lectureRef)}`),

  // Create a new note
  create: (note: Omit<Note, 'id'>) =>
    apiRequest<Note>('/notes', {
      method: 'POST',
      body: JSON.stringify(note),
    }),

  // Update a note
  update: (id: string, updates: Partial<Note>) =>
    apiRequest<Note>(`/notes/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    }),

  // Create multiple notes in batch
  createBatch: (notes: Omit<Note, 'id'>[]) =>
    Promise.all(notes.map(note => notesApi.create(note))),
}

// Chat API functions
export const chatApi = {
  // Get chat messages for a lecture
  getByLecture: (lectureRef: string) =>
    apiRequest<{ results: ChatMessage[] }>(`/chat?lectureRef=${encodeURIComponent(lectureRef)}`),

  // Create a new chat message
  create: (message: Omit<ChatMessage, 'id'>) =>
    apiRequest<ChatMessage>('/chat', {
      method: 'POST',
      body: JSON.stringify(message),
    }),

  // Update a chat message
  update: (id: string, updates: Partial<ChatMessage>) =>
    apiRequest<ChatMessage>(`/chat/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    }),
}

// Search API function
export const searchApi = {
  search: (query: string) =>
    apiRequest<any>(`/search?q=${encodeURIComponent(query)}`),
}

// Export all APIs as a single object
export const airballApi = {
  lectures: lecturesApi,
  transcripts: transcriptsApi,
  notes: notesApi,
  chat: chatApi,
  search: searchApi,
}

export default airballApi
