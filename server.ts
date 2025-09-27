import express from "express"
import cors from "cors"
import "dotenv/config"
import { Client } from "@notionhq/client"

const app = express()
app.use(cors())
app.use(express.json())

const notion = new Client({ auth: process.env.NOTION_API_TOKEN })
const DB_ID = process.env.AIRBALL_DATABASE_ID!

// Helpers
const text = (s?: string) => s ? { rich_text: [{ text: { content: s } }] } : { rich_text: [] }
const title = (s: string) => ({ title: [{ text: { content: s } }] })
const select = (name?: string) => name ? { select: { name } } : { select: null }
const status = (name?: string) => name ? { status: { name } } : { status: null }
const num = (n?: number) => typeof n === "number" ? { number: n } : { number: null }
const url = (u?: string) => u ? { url: u } : { url: null }
const date = (iso?: string) => iso ? { date: { start: iso } } : { date: null }

function toLectureProps(p: any) {
  return {
    Title: title(p.title),
    Branch: select("Ingestion"),
    Kind: select("Lecture"),
    Status: status(p.status || "Backlog"),
    "Source Type": select(p.sourceType),
    "Source URL": url(p.sourceUrl),
    Duration: num(p.duration),
    "Lecture Ref": text(p.lectureRef || p.title), // default
    "Captured On": date(p.capturedOn),
  }
}

function toTranscriptProps(p: any) {
  return {
    Title: title(`${p.lectureRef}  ${p.start_s ?? 0}-${p.end_s ?? 0}`),
    Branch: select("Transcript"),
    Kind: select("Transcript Chunk"),
    Status: status(p.status || "Backlog"),
    "Lecture Ref": text(p.lectureRef),
    Start_s: num(p.start_s),
    End_s: num(p.end_s),
    Content: text(p.content),
  }
}

function toNoteProps(p: any) {
  return {
    Title: title(`${p.lectureRef}  Note`),
    Branch: select("Notes"),
    Kind: select("Note"),
    Status: status(p.status || "Backlog"),
    "Lecture Ref": text(p.lectureRef),
    Summary: text(p.summary),
    Content: text(p.content),
    Start_s: num(p.start_s),
    End_s: num(p.end_s),
  }
}

function toChatProps(p: any) {
  return {
    Title: title(`${p.lectureRef}  Q/A`),
    Branch: select("Chat"),
    Kind: select("Chat Message"),
    Status: status(p.status || "Backlog"),
    "Lecture Ref": text(p.lectureRef),
    Question: text(p.question),
    Answer: text(p.answer),
    Start_s: num(p.start_s),
    End_s: num(p.end_s),
  }
}

// Endpoints
app.post("/api/lectures", async (req, res) => {
  const body = req.body
  const properties = toLectureProps(body)
  const page = await notion.pages.create({ parent: { database_id: DB_ID }, properties })
  res.json(page)
})

app.get("/api/lectures", async (req, res) => {
  const { status: st } = req.query
  const filter: any[] = [{ property: "Branch", select: { equals: "Ingestion" } }, { property: "Kind", select: { equals: "Lecture" } }]
  if (st) filter.push({ property: "Status", status: { equals: String(st) } })
  const result = await notion.databases.query({ database_id: DB_ID, filter: { and: filter } })
  res.json(result)
})

app.get("/api/lectures/:id", async (req, res) => {
  try {
    const page = await notion.pages.retrieve({ page_id: req.params.id })
    res.json(page)
  } catch (error) {
    res.status(404).json({ error: "Lecture not found" })
  }
})

app.patch("/api/lectures/:id", async (req, res) => {
  try {
    const properties = toLectureProps(req.body)
    const page = await notion.pages.update({ page_id: req.params.id, properties })
    res.json(page)
  } catch (error) {
    res.status(400).json({ error: "Failed to update lecture" })
  }
})

app.post("/api/transcripts", async (req, res) => {
  const properties = toTranscriptProps(req.body)
  const page = await notion.pages.create({ parent: { database_id: DB_ID }, properties })
  res.json(page)
})

app.get("/api/transcripts", async (req, res) => {
  const { lectureRef } = req.query
  const and: any[] = [{ property: "Branch", select: { equals: "Transcript" } }]
  if (lectureRef) and.push({ property: "Lecture Ref", rich_text: { equals: String(lectureRef) } })
  const result = await notion.databases.query({
    database_id: DB_ID,
    filter: { and },
    sorts: [{ property: "Start_s", direction: "ascending" }]
  })
  res.json(result)
})

app.patch("/api/transcripts/:id", async (req, res) => {
  try {
    const properties = toTranscriptProps(req.body)
    const page = await notion.pages.update({ page_id: req.params.id, properties })
    res.json(page)
  } catch (error) {
    res.status(400).json({ error: "Failed to update transcript chunk" })
  }
})

app.post("/api/notes", async (req, res) => {
  const page = await notion.pages.create({ parent: { database_id: DB_ID }, properties: toNoteProps(req.body) })
  res.json(page)
})

app.get("/api/notes", async (req, res) => {
  const { lectureRef } = req.query
  const and: any[] = [{ property: "Branch", select: { equals: "Notes" } }]
  if (lectureRef) and.push({ property: "Lecture Ref", rich_text: { equals: String(lectureRef) } })
  const result = await notion.databases.query({ database_id: DB_ID, filter: { and } })
  res.json(result)
})

app.patch("/api/notes/:id", async (req, res) => {
  try {
    const properties = toNoteProps(req.body)
    const page = await notion.pages.update({ page_id: req.params.id, properties })
    res.json(page)
  } catch (error) {
    res.status(400).json({ error: "Failed to update note" })
  }
})

app.post("/api/chat", async (req, res) => {
  const page = await notion.pages.create({ parent: { database_id: DB_ID }, properties: toChatProps(req.body) })
  res.json(page)
})

app.get("/api/chat", async (req, res) => {
  const { lectureRef } = req.query
  const and: any[] = [{ property: "Branch", select: { equals: "Chat" } }]
  if (lectureRef) and.push({ property: "Lecture Ref", rich_text: { equals: String(lectureRef) } })
  const result = await notion.databases.query({ database_id: DB_ID, filter: { and } })
  res.json(result)
})

app.patch("/api/chat/:id", async (req, res) => {
  try {
    const properties = toChatProps(req.body)
    const page = await notion.pages.update({ page_id: req.params.id, properties })
    res.json(page)
  } catch (error) {
    res.status(400).json({ error: "Failed to update chat message" })
  }
})

app.get("/api/search", async (req, res) => {
  const { q } = req.query
  if (!q || typeof q !== "string") {
    return res.status(400).json({ error: "Query parameter 'q' is required and must be a string" })
  }
  try {
    const searchResults = await notion.search({
      query: q,
      filter: { property: "object", value: "page" },
      page_size: 20
    })
    // Filter results to only those in our Airball database
    const filteredResults = searchResults.results.filter((page: any) => {
      return page.parent && page.parent.database_id === DB_ID
    })
    res.json(filteredResults)
  } catch (error) {
    res.status(500).json({ error: "Search failed" })
  }
})

app.listen(3001, () => console.log("Airball API running on :3001"))
