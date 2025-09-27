import { useState, useEffect, useCallback } from 'react'
import { airballApi, Lecture, TranscriptChunk, Note, ChatMessage } from './api-client'

// Custom hooks for data management
export function useLectures(status?: string) {
  const [lectures, setLectures] = useState<Lecture[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchLectures = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await airballApi.lectures.getAll({ status })
      setLectures(response.results)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch lectures')
    } finally {
      setLoading(false)
    }
  }, [status])

  useEffect(() => {
    fetchLectures()
  }, [fetchLectures])

  const createLecture = useCallback(async (lectureData: Omit<Lecture, 'id'>) => {
    try {
      const newLecture = await airballApi.lectures.create(lectureData)
      setLectures(prev => [...prev, newLecture])
      return newLecture
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create lecture')
      throw err
    }
  }, [])

  const updateLecture = useCallback(async (id: string, updates: Partial<Lecture>) => {
    try {
      const updatedLecture = await airballApi.lectures.update(id, updates)
      setLectures(prev => prev.map(l => l.id === id ? updatedLecture : l))
      return updatedLecture
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update lecture')
      throw err
    }
  }, [])

  return {
    lectures,
    loading,
    error,
    refetch: fetchLectures,
    createLecture,
    updateLecture,
  }
}

export function useTranscripts(lectureRef: string) {
  const [transcripts, setTranscripts] = useState<TranscriptChunk[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchTranscripts = useCallback(async () => {
    if (!lectureRef) return

    setLoading(true)
    setError(null)
    try {
      const response = await airballApi.transcripts.getByLecture(lectureRef)
      setTranscripts(response.results)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch transcripts')
    } finally {
      setLoading(false)
    }
  }, [lectureRef])

  useEffect(() => {
    fetchTranscripts()
  }, [fetchTranscripts])

  const createTranscript = useCallback(async (transcriptData: Omit<TranscriptChunk, 'id'>) => {
    try {
      const newTranscript = await airballApi.transcripts.create(transcriptData)
      setTranscripts(prev => [...prev, newTranscript])
      return newTranscript
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create transcript')
      throw err
    }
  }, [])

  const createTranscriptsBatch = useCallback(async (transcriptsData: Omit<TranscriptChunk, 'id'>[]) => {
    try {
      const newTranscripts = await airballApi.transcripts.createBatch(transcriptsData)
      setTranscripts(prev => [...prev, ...newTranscripts])
      return newTranscripts
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create transcripts')
      throw err
    }
  }, [])

  return {
    transcripts,
    loading,
    error,
    refetch: fetchTranscripts,
    createTranscript,
    createTranscriptsBatch,
  }
}

export function useNotes(lectureRef: string) {
  const [notes, setNotes] = useState<Note[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchNotes = useCallback(async () => {
    if (!lectureRef) return

    setLoading(true)
    setError(null)
    try {
      const response = await airballApi.notes.getByLecture(lectureRef)
      setNotes(response.results)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch notes')
    } finally {
      setLoading(false)
    }
  }, [lectureRef])

  useEffect(() => {
    fetchNotes()
  }, [fetchNotes])

  const createNote = useCallback(async (noteData: Omit<Note, 'id'>) => {
    try {
      const newNote = await airballApi.notes.create(noteData)
      setNotes(prev => [...prev, newNote])
      return newNote
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create note')
      throw err
    }
  }, [])

  return {
    notes,
    loading,
    error,
    refetch: fetchNotes,
    createNote,
  }
}

export function useChat(lectureRef: string) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchMessages = useCallback(async () => {
    if (!lectureRef) return

    setLoading(true)
    setError(null)
    try {
      const response = await airballApi.chat.getByLecture(lectureRef)
      setMessages(response.results)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch chat messages')
    } finally {
      setLoading(false)
    }
  }, [lectureRef])

  useEffect(() => {
    fetchMessages()
  }, [fetchMessages])

  const sendMessage = useCallback(async (messageData: Omit<ChatMessage, 'id'>) => {
    try {
      const newMessage = await airballApi.chat.create(messageData)
      setMessages(prev => [...prev, newMessage])
      return newMessage
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send message')
      throw err
    }
  }, [])

  return {
    messages,
    loading,
    error,
    refetch: fetchMessages,
    sendMessage,
  }
}
