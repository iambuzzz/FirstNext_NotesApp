"use client";
import React, { useState } from "react";
import toast from "react-hot-toast";

const NotesClient = ({ initialNotes }) => {
  const [notes, setNotes] = useState(initialNotes || []);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [editingContent, setEditingContent] = useState("");

  const formatDate = (date) =>
    new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(date));

  const createNote = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    setLoading(true);
    try {
      const response = await fetch("/api/notes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ title, content }),
      });
      const data = await response.json();
      if (data.success) {
        const normalizedNote = {
          _id: data.data._id,
          title: data.data.title,
          content: data.data.content,
          createdAt: formatDate(data.data.createdAt),
          updatedAt: formatDate(data.data.updatedAt),
        };

        setNotes((prev) => [normalizedNote, ...prev]);
        toast.success("Note created successfully!");
      }
      setTitle("");
      setContent("");
    } catch (error) {
      console.error("Error creating note:", error);
      toast.error("Failed to create note. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const deleteNote = async (id) => {
    try {
      const response = await fetch(`/api/notes/${id}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (data.success) {
        setNotes((prev) => prev.filter((note) => note._id !== id));
        toast.success("Note deleted successfully!");
      } else {
        toast.error("Failed to delete note.");
      }
    } catch (error) {
      console.error("Error deleting note:", error);
      toast.error("Failed to delete note. Please try again.");
    }
  };

  const updateNote = async (id) => {
    if (!editingTitle.trim() || !editingContent.trim()) return;
    setLoading(true);
    try {
      const response = await fetch(`/api/notes/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: editingTitle,
          content: editingContent,
        }),
      });
      const data = await response.json();
      if (data.success) {
        setNotes((prev) =>
          prev.map((note) =>
            note._id === id
              ? {
                  ...note,
                  title: editingTitle,
                  content: editingContent,
                  updatedAt: formatDate(new Date()),
                }
              : note,
          ),
        );
        cancelEditing();
        toast.success("Note updated successfully!");
      } else {
        toast.error("Failed to update note.");
      }
    } catch (error) {
      console.error("Error updating note:", error);
      toast.error("Failed to update note. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const startEditing = (note) => {
    setEditingId(note._id);
    setEditingTitle(note.title);
    setEditingContent(note.content);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditingTitle("");
    setEditingContent("");
  };

  return (
    <div className="space-y-6">
      <form onSubmit={createNote} className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4 text-gray-800">
          Create a New Notes
        </h2>
        <div className="space-y-4">
          <input
            type="text"
            placeholder="Title"
            className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-800"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <textarea
            placeholder="Content"
            className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-800"
            required
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
          >
            {loading ? "Saving..." : "Create Note"}
          </button>
        </div>
      </form>
      <div className="mt-6">
        <h2 className="text-xl font-semibold mb-4">All Notes</h2>
        {notes.length === 0 ? (
          <p className="">No notes available.</p>
        ) : (
          <ul className="space-y-2">
            {notes.map((note) =>
              editingId === note._id ? (
                <div
                  key={note._id}
                  className="space-y-4 bg-white p-4 rounded-lg shadow-md"
                >
                  <input
                    type="text"
                    placeholder="Edit Title"
                    className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-800"
                    required
                    value={editingTitle}
                    onChange={(e) => setEditingTitle(e.target.value)}
                  />
                  <textarea
                    placeholder="Edit Content"
                    className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-800"
                    required
                    value={editingContent}
                    onChange={(e) => setEditingContent(e.target.value)}
                  />
                  <div className="flex space-x-2 mt-0">
                    <button
                      onClick={() => updateNote(editingId)}
                      disabled={loading}
                      className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
                    >
                      {loading ? "Saving..." : "Save"}
                    </button>
                    <button
                      onClick={cancelEditing}
                      className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <li
                  key={note._id}
                  className="bg-white p-4 rounded-lg shadow-md"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-bold text-lg text-gray-800">
                      {note.title}
                    </h3>
                    <div>
                      <button
                        onClick={() => startEditing(note)}
                        className="text-blue-500 hover:text-blue-700 mr-2"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteNote(note._id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  <p className="text-gray-600">{note.content}</p>
                  <p className="text-sm text-gray-500">
                    Created : {note.createdAt}
                  </p>
                  {note.updatedAt !== note.createdAt && (
                    <p className="text-sm text-gray-500">
                      Updated : {note.updatedAt}
                    </p>
                  )}
                </li>
              ),
            )}
          </ul>
        )}
      </div>
    </div>
  );
};

export default NotesClient;
