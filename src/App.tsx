/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, MouseEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Search, Trash2, Edit2, X, FileText, Pin, Copy, Check } from 'lucide-react';

interface Note {
  id: string;
  title: string;
  content: string;
  updatedAt: number;
  isPinned?: boolean;
  color?: string;
}

const NOTE_COLORS = [
  { name: 'gray', class: 'from-gray-900 to-gray-800' },
  { name: 'blue', class: 'from-blue-900/30 to-gray-900' },
  { name: 'purple', class: 'from-purple-900/30 to-gray-900' },
  { name: 'green', class: 'from-emerald-900/30 to-gray-900' },
  { name: 'orange', class: 'from-orange-900/30 to-gray-900' },
  { name: 'pink', class: 'from-pink-900/30 to-gray-900' },
  { name: 'red', class: 'from-red-900/30 to-gray-900' },
];

export default function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [copiedStates, setCopiedStates] = useState<Record<string, boolean>>({});
  
  // Modal Fields
  const [modalTitle, setModalTitle] = useState('');
  const [modalContent, setModalContent] = useState('');
  const [modalColor, setModalColor] = useState(NOTE_COLORS[0].name);

  // Initial load from local storage
  useEffect(() => {
    const savedNotes = localStorage.getItem('flux-notes');
    if (savedNotes) {
      setNotes(JSON.parse(savedNotes));
    }
  }, []);

  // Save to local storage
  useEffect(() => {
    localStorage.setItem('flux-notes', JSON.stringify(notes));
  }, [notes]);

  const saveNote = () => {
    if (!modalTitle.trim()) return;

    if (editingNote) {
      setNotes(prev => prev.map(n => n.id === editingNote.id ? { ...n, title: modalTitle, content: modalContent, color: modalColor, updatedAt: Date.now() } : n));
    } else {
      const newNote: Note = {
        id: crypto.randomUUID(),
        title: modalTitle,
        content: modalContent,
        updatedAt: Date.now(),
        isPinned: false,
        color: modalColor,
      };
      setNotes(prev => [newNote, ...prev]);
    }
    closeModal();
  };

  const deleteNote = (id: string, e: MouseEvent) => {
    e.stopPropagation();
    setNotes(prev => prev.filter(n => n.id !== id));
  };

  const togglePin = (id: string, e: MouseEvent) => {
    e.stopPropagation();
    setNotes(prev => prev.map(n => n.id === id ? { ...n, isPinned: !n.isPinned } : n));
  };

  const copyNote = (id: string, content: string, e: MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(content);
    setCopiedStates(prev => ({ ...prev, [id]: true }));
    setTimeout(() => {
      setCopiedStates(prev => ({ ...prev, [id]: false }));
    }, 2000);
  };

  const openModal = (note?: Note) => {
    if (note) {
      setEditingNote(note);
      setModalTitle(note.title);
      setModalContent(note.content);
      setModalColor(note.color || NOTE_COLORS[0].name);
    } else {
      setEditingNote(null);
      setModalTitle('');
      setModalContent('');
      setModalColor(NOTE_COLORS[0].name);
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingNote(null);
    setModalTitle('');
    setModalContent('');
    setModalColor(NOTE_COLORS[0].name);
  };

  const filteredNotes = notes
    .filter(n => 
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      n.content.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return b.updatedAt - a.updatedAt;
    });

  return (
    <div className="min-h-screen bg-gray-950 p-6 md:p-10 font-sans">
      <header className="max-w-5xl mx-auto mb-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-4xl font-semibold text-white tracking-tight">Flux Notes</h1>
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
          <input
            id="search-input"
            type="text"
            placeholder="Search notes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-gray-900 text-white pl-10 pr-4 py-2 rounded-xl border border-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-700 transition"
          />
        </div>
      </header>

      <main className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        <AnimatePresence>
          {filteredNotes.map(note => (
            <motion.div
              layout
              key={note.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`bg-gradient-to-br ${NOTE_COLORS.find(c => c.name === (note.color || 'gray'))?.class} border ${note.isPinned ? 'border-yellow-600' : 'border-gray-800'} p-6 rounded-2xl flex flex-col gap-3 hover:border-gray-700 transition cursor-pointer group`}
              onClick={() => openModal(note)}
            >
              <h3 className="text-xl font-medium text-white truncate">{note.title}</h3>
              <p className="text-gray-400 text-sm flex-grow line-clamp-4">{note.content}</p>
              <div className="flex justify-between items-center mt-2">
                <span className="text-xs text-gray-600">{new Date(note.updatedAt).toLocaleDateString()}</span>
                <div className="flex gap-2">
                  <button onClick={(e) => togglePin(note.id, e)} className={`p-2 transition ${note.isPinned ? 'text-yellow-400' : 'text-gray-500 hover:text-yellow-400'}`}>
                    <Pin className="w-4 h-4" />
                  </button>
                  <button onClick={(e) => copyNote(note.id, note.content, e)} className={`p-2 transition ${copiedStates[note.id] ? 'text-green-400' : 'text-gray-500 hover:text-green-400'}`}>
                    {copiedStates[note.id] ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </button>
                  <button onClick={(e) => deleteNote(note.id, e)} className="p-2 text-gray-500 hover:text-red-400 transition">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </main>

      <button
        id="fab-add"
        onClick={() => openModal()}
        className="fixed bottom-8 right-8 bg-white text-gray-950 p-4 rounded-full shadow-lg hover:scale-105 transition active:scale-95 z-40"
      >
        <Plus className="w-8 h-8" />
      </button>

      {/* Modal/Form */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6"
            onClick={closeModal}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-gray-900 border border-gray-800 p-8 rounded-3xl w-full max-w-lg flex flex-col gap-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-semibold text-white">{editingNote ? 'Edit Note' : 'New Note'}</h2>
                <button onClick={closeModal} className="text-gray-400 hover:text-white transition">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <input
                id="note-title"
                value={modalTitle}
                onChange={(e) => setModalTitle(e.target.value)}
                placeholder="Title"
                className="w-full bg-gray-950 text-white px-4 py-3 rounded-xl border border-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-700"
              />
              <textarea
                id="note-content"
                value={modalContent}
                onChange={(e) => setModalContent(e.target.value)}
                placeholder="Take a note..."
                rows={6}
                className="w-full bg-gray-950 text-white px-4 py-3 rounded-xl border border-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-700 resize-none"
              />
              <div className="flex gap-2">
                {NOTE_COLORS.map(c => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setModalColor(c.name)}
                    className={`w-8 h-8 rounded-full bg-gradient-to-br ${c.class} ${modalColor === c.name ? 'ring-2 ring-white ring-offset-2 ring-offset-gray-900' : ''}`}
                  />
                ))}
              </div>
              <button 
                onClick={saveNote}
                className="bg-white text-gray-950 font-medium py-3 rounded-xl hover:bg-gray-200 transition"
              >
                Save Note
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
