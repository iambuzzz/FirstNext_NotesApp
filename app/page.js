import Image from "next/image";
import dbConnect from "@/lib/db";
import NotesClient from "@/components/NotesClient";
import Note from "@/models/Note";

function formatDate(date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

async function getNotes() {
  await dbConnect();
  const notes = await Note.find({}).sort({ createdAt: -1 }).lean();
  return notes.map((note) => ({
    ...note,
    _id: note._id.toString(),
    createdAt: formatDate(note.createdAt),
    updatedAt: formatDate(note.updatedAt),
  }));
}
export default async function Home() {
  const notes = await getNotes();
  console.log("Fetched notes:", notes);
  return (
    <div className="container mx-auto py-4 pr-4">
      <h1 className="text-4xl font-bold mb-4">Welcome to My Next.js App</h1>
      <NotesClient initialNotes={notes} />
    </div>
  );
}
